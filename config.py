
import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Flask configuration
FLASK_SECRET_KEY = os.getenv("FLASK_SECRET_KEY")

if not FLASK_SECRET_KEY:
    raise RuntimeError(
        "FLASK_SECRET_KEY is missing from your .env file."
    )

# Spotify credentials
SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")

SPOTIFY_REDIRECT_URI = os.getenv(
    "SPOTIFY_REDIRECT_URI",
    "http://127.0.0.1:5000/callback"
)

# Spotify API URLs
SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize"
SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
SPOTIFY_API_BASE = "https://api.spotify.com/v1"

# Spotify playlist
SPOTIFY_PLAYLIST_ID = "3gPE5ibdw2i1X4iHBErbEn"
SPOTIFY_PLAYLIST_URI = f"spotify:playlist:{SPOTIFY_PLAYLIST_ID}"

# Spotify permissions
SPOTIFY_SCOPES = [
    "streaming",
    "user-read-email",
    "user-read-private",
    "user-read-playback-state",
    "user-modify-playback-state",
    "user-read-currently-playing",
    "playlist-read-private",
    "playlist-read-collaborative"
]

# Spotify token storage
TOKEN_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "spotify_token.json"
)
