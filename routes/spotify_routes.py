
import os
import json
import time
import secrets
import requests

from flask import (
    current_app,
    jsonify,
    redirect,
    request,
    session,
    url_for
)

from config import (
    SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REDIRECT_URI,
    SPOTIFY_AUTH_URL,
    SPOTIFY_TOKEN_URL,
    SPOTIFY_API_BASE,
    SPOTIFY_PLAYLIST_ID,
    SPOTIFY_PLAYLIST_URI,
    SPOTIFY_SCOPES,
    TOKEN_FILE
)


def register_spotify_routes(app):

    # CHECK IF SPOTIFY CREDENTIALS ARE AVAILABLE
    def spotify_credentials_available():
        return bool(
            SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET
        )

    # SAVE SPOTIFY TOKENS
    def save_spotify_tokens(token_data):
        """Save Spotify tokens locally."""

        existing_tokens = {}

        if os.path.exists(TOKEN_FILE):
            try:
                with open(TOKEN_FILE, "r", encoding="utf-8") as file:
                    existing_tokens = json.load(file)
            except (json.JSONDecodeError, OSError):
                existing_tokens = {}

        tokens = {
            **existing_tokens,
            **token_data
        }

        if "expires_in" in token_data:
            tokens["expires_at"] = (
                time.time() + int(token_data["expires_in"])
            )

        with open(TOKEN_FILE, "w", encoding="utf-8") as file:
            json.dump(tokens, file, indent=4)

    # LOAD SAVED SPOTIFY TOKENS
    def load_spotify_tokens():
        """Load saved Spotify tokens."""

        if not os.path.exists(TOKEN_FILE):
            return None

        try:
            with open(TOKEN_FILE, "r", encoding="utf-8") as file:
                return json.load(file)
        except (json.JSONDecodeError, OSError):
            return None

    # REFRESH SPOTIFY ACCESS TOKEN
    def refresh_spotify_access_token():
        """Refresh the Spotify access token."""

        tokens = load_spotify_tokens()

        if not tokens or not tokens.get("refresh_token"):
            return None

        if not spotify_credentials_available():
            return None

        try:
            response = requests.post(
                SPOTIFY_TOKEN_URL,
                data={
                    "grant_type": "refresh_token",
                    "refresh_token": tokens["refresh_token"]
                },
                auth=(
                    SPOTIFY_CLIENT_ID,
                    SPOTIFY_CLIENT_SECRET
                ),
                timeout=15
            )

            response.raise_for_status()

            new_tokens = response.json()

            if "refresh_token" not in new_tokens:
                new_tokens["refresh_token"] = tokens["refresh_token"]

            save_spotify_tokens(new_tokens)

            return new_tokens.get("access_token")

        except requests.RequestException:
            current_app.logger.exception(
                "Unable to refresh Spotify access token."
            )
            return None

    # GET A VALID SPOTIFY ACCESS TOKEN
    def get_spotify_access_token():
        """Return a valid access token, refreshing when necessary."""

        tokens = load_spotify_tokens()

        if not tokens:
            return None

        expires_at = tokens.get("expires_at", 0)

        if (
            tokens.get("access_token")
            and time.time() < expires_at - 60
        ):
            return tokens["access_token"]

        return refresh_spotify_access_token()

    # CREATE SPOTIFY API HEADERS
    def spotify_api_headers():
        """Return authorization headers for Spotify Web API."""

        access_token = get_spotify_access_token()

        if not access_token:
            return None

        return {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

    # GET SPOTIFY ERROR MESSAGE
    def spotify_error_message(response):
        """Extract a readable error message from Spotify's response."""

        try:
            error_data = response.json()
            error = error_data.get("error", {})

            if isinstance(error, dict):
                return error.get(
                    "message",
                    str(error_data)
                )

            return str(error)

        except (ValueError, AttributeError):
            return response.text or "Unknown Spotify error."

    # =====================================================
    # SPOTIFY LOGIN AND AUTHORIZATION
    # =====================================================

    @app.route("/login/spotify")
    def spotify_login():

        if not spotify_credentials_available():
            return (
                "Spotify credentials are missing from your .env file.",
                500
            )

        state = secrets.token_urlsafe(32)
        session["spotify_oauth_state"] = state

        authorization_params = {
            "client_id": SPOTIFY_CLIENT_ID,
            "response_type": "code",
            "redirect_uri": SPOTIFY_REDIRECT_URI,
            "scope": " ".join(SPOTIFY_SCOPES),
            "state": state
        }

        authorization_url = requests.Request(
            "GET",
            SPOTIFY_AUTH_URL,
            params=authorization_params
        ).prepare().url

        return redirect(authorization_url)

    @app.route("/callback")
    def spotify_callback():

        if request.args.get("error"):
            return (
                "Spotify authorization was not completed: "
                + request.args.get("error"),
                400
            )

        returned_state = request.args.get("state")
        saved_state = session.pop("spotify_oauth_state", None)

        if (
            not returned_state
            or not saved_state
            or not secrets.compare_digest(
                returned_state,
                saved_state
            )
        ):
            return "Invalid Spotify authorization state.", 400

        authorization_code = request.args.get("code")

        if not authorization_code:
            return "Spotify authorization code is missing.", 400

        try:
            response = requests.post(
                SPOTIFY_TOKEN_URL,
                data={
                    "grant_type": "authorization_code",
                    "code": authorization_code,
                    "redirect_uri": SPOTIFY_REDIRECT_URI
                },
                auth=(
                    SPOTIFY_CLIENT_ID,
                    SPOTIFY_CLIENT_SECRET
                ),
                timeout=15
            )

            response.raise_for_status()

            token_data = response.json()
            save_spotify_tokens(token_data)

            session["spotify_connected"] = True

            return redirect(url_for("profile"))

        except requests.RequestException:
            current_app.logger.exception(
                "Spotify authorization code exchange failed."
            )
            return (
                "Unable to connect your Spotify account. Please try again.",
                502
            )

    # =====================================================
    # SPOTIFY PLAYER TOKEN ENDPOINT
    # =====================================================

    @app.route("/spotify/token")
    def spotify_player_token():

        access_token = get_spotify_access_token()

        if not access_token:
            return jsonify({
                "authenticated": False,
                "error": "Spotify account is not connected."
            }), 401

        return jsonify({
            "authenticated": True,
            "access_token": access_token
        })

    # =====================================================
    # SPOTIFY CONNECTION STATUS
    # =====================================================

    @app.route("/spotify/status")
    def spotify_status():

        access_token = get_spotify_access_token()

        return jsonify({
            "authenticated": bool(access_token)
        })

    # =====================================================
    # GET SONGS FROM YOUR SPOTIFY PLAYLIST
    # =====================================================

    @app.route("/spotify/playlist")
    def spotify_playlist():

        headers = spotify_api_headers()

        if not headers:
            return jsonify({
                "error": "Spotify account is not connected.",
                "details": "Please connect your Spotify account again."
            }), 401

        tracks = []

        next_url = (
            f"{SPOTIFY_API_BASE}/playlists/"
            f"{SPOTIFY_PLAYLIST_ID}/items"
        )

        try:
            while next_url:

                response = requests.get(
                    next_url,
                    headers=headers,
                    params={"limit": 100} if not tracks else None,
                    timeout=20
                )

                if response.status_code != 200:
                    spotify_message = spotify_error_message(response)

                    current_app.logger.error(
                        "Spotify playlist request failed. Status: %s. Details: %s",
                        response.status_code,
                        spotify_message
                    )

                    return jsonify({
                        "error": "Unable to retrieve your Spotify playlist.",
                        "details": spotify_message,
                        "spotify_status": response.status_code
                    }), response.status_code

                data = response.json()

                for item in data.get("items", []):

                    track = item.get("item")

                    if not track or track.get("is_local"):
                        continue

                    album = track.get("album") or {}
                    images = album.get("images") or []

                    image_url = (
                        images[0].get("url")
                        if images
                        else None
                    )

                    tracks.append({
                        "id": track.get("id"),
                        "uri": track.get("uri"),
                        "name": track.get("name"),
                        "artists": [
                            artist.get("name")
                            for artist in track.get("artists", [])
                        ],
                        "album": album.get("name"),
                        "image": image_url,
                        "duration_ms": track.get("duration_ms"),
                        "is_playable": track.get("is_playable", True)
                    })

                next_url = data.get("next")

                if (
                    next_url
                    and not next_url.startswith(SPOTIFY_API_BASE + "/")
                ):
                    return jsonify({
                        "error": "Unexpected Spotify pagination URL."
                    }), 502

            return jsonify({
                "playlist_name": "New faves",
                "playlist_uri": SPOTIFY_PLAYLIST_URI,
                "tracks": tracks
            })

        except requests.RequestException as error:
            current_app.logger.exception(
                "Unable to retrieve Spotify playlist."
            )

            return jsonify({
                "error": "Unable to communicate with Spotify.",
                "details": str(error)
            }), 502

    # =====================================================
    # TRANSFER PLAYBACK TO THE WEB PLAYER DEVICE
    # =====================================================

    @app.route("/spotify/transfer", methods=["POST"])
    def spotify_transfer():

        headers = spotify_api_headers()

        if not headers:
            return jsonify({
                "success": False,
                "error": "Spotify account is not connected."
            }), 401

        data = request.get_json(silent=True) or {}
        device_id = data.get("device_id")

        if not device_id:
            return jsonify({
                "success": False,
                "error": "A Spotify device ID is required."
            }), 400

        try:
            response = requests.put(
                f"{SPOTIFY_API_BASE}/me/player",
                headers=headers,
                json={
                    "device_ids": [device_id],
                    "play": True
                },
                timeout=15
            )

            if response.status_code not in (200, 204):
                message = spotify_error_message(response)

                current_app.logger.error(
                    "Spotify device transfer failed. Status: %s. Details: %s",
                    response.status_code,
                    message
                )

                return jsonify({
                    "success": False,
                    "error": message,
                    "spotify_status": response.status_code
                }), response.status_code

            return jsonify({
                "success": True
            })

        except requests.RequestException as error:
            current_app.logger.exception(
                "Unable to transfer Spotify playback."
            )

            return jsonify({
                "success": False,
                "error": str(error)
            }), 502

    # =====================================================
    # PLAY A SELECTED SONG ON THE WEB PLAYBACK SDK DEVICE
    # =====================================================

    @app.route("/spotify/play", methods=["POST"])
    def spotify_play():

        headers = spotify_api_headers()

        if not headers:
            return jsonify({
                "success": False,
                "error": "Spotify account is not connected."
            }), 401

        data = request.get_json(silent=True) or {}

        device_id = data.get("device_id")
        track_uri = data.get("track_uri")

        if not device_id or not track_uri:
            return jsonify({
                "success": False,
                "error": "A Spotify device ID and track URI are required."
            }), 400

        if (
            not isinstance(track_uri, str)
            or not track_uri.startswith("spotify:track:")
        ):
            return jsonify({
                "success": False,
                "error": "Invalid Spotify track URI."
            }), 400

        try:
            response = requests.put(
                f"{SPOTIFY_API_BASE}/me/player/play",
                params={"device_id": device_id},
                headers=headers,
                json={
                    "uris": [track_uri]
                },
                timeout=15
            )

            if response.status_code not in (200, 204):
                message = spotify_error_message(response)

                current_app.logger.error(
                    "Spotify playback error. Status: %s. Details: %s",
                    response.status_code,
                    message
                )

                return jsonify({
                    "success": False,
                    "error": message,
                    "spotify_status": response.status_code
                }), response.status_code

            return jsonify({
                "success": True,
                "message": "Playback started."
            })

        except requests.RequestException as error:
            current_app.logger.exception(
                "Unable to start Spotify playback."
            )

            return jsonify({
                "success": False,
                "error": str(error)
            }), 502

    # =====================================================
    # LOG OUT OF SPOTIFY
    # =====================================================

    @app.route("/logout/spotify")
    def spotify_logout():

        if os.path.exists(TOKEN_FILE):
            os.remove(TOKEN_FILE)

        session.pop("spotify_oauth_state", None)
        session.pop("spotify_connected", None)

        return redirect(url_for("profile"))
