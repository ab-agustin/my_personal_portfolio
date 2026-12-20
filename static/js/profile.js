
/* =========================================
   PROFILE PAGE JAVASCRIPT
   Navigation, Spotify playback, lyrics,
   progress bar, and Surprise Me.
========================================= */

"use strict";

// -----------------------------------------
// PROFILE PAGE NAVIGATION
// -----------------------------------------
function showProfileView(viewId) {
    document.querySelectorAll(".profile-view").forEach((view) => {
        view.classList.remove("active");
    });

    const selectedView = document.getElementById(viewId);
    if (selectedView) selectedView.classList.add("active");

    document.body.classList.toggle("about-open", viewId === "about-view");
}

document.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-profile-view]");
    if (viewButton) {
        showProfileView(viewButton.dataset.profileView);
        return;
    }

    const moodButton = event.target.closest("[data-mood]");
    if (moodButton) giveSurprise(moodButton.dataset.mood);
});

// -----------------------------------------
// SPOTIFY CONFIGURATION
// -----------------------------------------
const SPOTIFY_PLAYLIST_URI = "spotify:playlist:1YJqjuRruwITB2JqSaRJEX";

let spotifyPlayer = null;
let spotifyDeviceId = null;
let spotifyReady = false;
let spotifyTracks = [];
let selectedTrackIndex = 0;
let currentTrackKey = "";
let lastSearchedSong = "";
let lyricsRequestNumber = 0;
let isSeeking = false;

const spotifyStatus = document.getElementById("spotify-status");
const currentSongElement = document.getElementById("current-song");
const currentArtistElement = document.getElementById("current-artist");
const lyricsDisplay = document.getElementById("lyrics-display");

const selectedSongTitle = document.getElementById("selected-song-title");
const selectedSongArtist = document.getElementById("selected-song-artist");

const songPickerToggle = document.getElementById("song-picker-toggle");
const songPickerMenu = document.getElementById("song-picker-menu");
const songPickerList = document.getElementById("song-picker-list");

const spotifyToggle = document.getElementById("spotify-toggle");
const spotifyPrevious = document.getElementById("spotify-previous");
const spotifyNext = document.getElementById("spotify-next");

// Progress bar elements
const spotifySeek = document.getElementById("spotify-seek");
const spotifyCurrentTime = document.getElementById("spotify-current-time");
const spotifyDuration = document.getElementById("spotify-duration");

// -----------------------------------------
// HELPER FUNCTIONS
// -----------------------------------------
function setSpotifyStatus(message) {
    if (spotifyStatus) {
        spotifyStatus.textContent = message;
    }
}

function formatSpotifyTime(milliseconds) {
    const seconds = Math.floor((milliseconds || 0) / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function setPlayerControlsEnabled(enabled) {
    [spotifyToggle, spotifyPrevious, spotifyNext].forEach((button) => {
        if (button) button.disabled = !enabled;
    });
}

// -----------------------------------------
// UPDATE PROGRESS BAR
// -----------------------------------------
function updateProgressBar(state) {
    if (!state) return;

    const duration = state.duration || 0;
    const position = state.position || 0;

    if (spotifySeek && !isSeeking) {
        spotifySeek.max = duration;
        spotifySeek.value = position;
        spotifySeek.disabled = duration <= 0;
    }

    if (spotifyCurrentTime) {
        spotifyCurrentTime.textContent = formatSpotifyTime(position);
    }

    if (spotifyDuration) {
        spotifyDuration.textContent = formatSpotifyTime(duration);
    }
}

// -----------------------------------------
// SONG SELECTION DROPDOWN
// -----------------------------------------
function updateSongSelector() {
    if (!selectedSongTitle || !selectedSongArtist) return;

    if (!spotifyTracks.length) {
        selectedSongTitle.textContent = "No songs found";
        selectedSongArtist.textContent = "Check your Spotify playlist";

        if (songPickerToggle) songPickerToggle.disabled = true;
        if (songPickerList) songPickerList.replaceChildren();

        return;
    }

    const track = spotifyTracks[selectedTrackIndex];

    selectedSongTitle.textContent = track.name || "Untitled song";
    selectedSongArtist.textContent =
        (track.artists || []).join(", ") || "Unknown artist";

    if (songPickerToggle) songPickerToggle.disabled = false;

    if (songPickerList) {
        songPickerList.replaceChildren();

        spotifyTracks.forEach((item, index) => {
            const option = document.createElement("button");

            option.type = "button";
            option.className = "song-picker-option";
            option.setAttribute("role", "option");
            option.setAttribute(
                "aria-selected",
                String(index === selectedTrackIndex)
            );

            option.innerHTML =
                '<span class="song-option-number"></span>' +
                '<span class="song-option-copy">' +
                '<strong></strong><small></small></span>';

            option.querySelector(".song-option-number").textContent =
                String(index + 1).padStart(2, "0");

            option.querySelector("strong").textContent =
                item.name || "Untitled song";

            option.querySelector("small").textContent =
                (item.artists || []).join(", ") || "Unknown artist";

            option.addEventListener("click", () => {
                setSelectedTrack(index, true);
                closeSongPicker();
            });

            songPickerList.appendChild(option);
        });
    }
}

function openSongPicker() {
    if (!songPickerMenu || !songPickerToggle || songPickerToggle.disabled) {
        return;
    }

    songPickerMenu.hidden = false;
    songPickerToggle.setAttribute("aria-expanded", "true");

    const activeOption =
        songPickerList?.querySelector('[aria-selected="true"]');

    activeOption?.scrollIntoView({ block: "nearest" });
}

function closeSongPicker() {
    if (!songPickerMenu || !songPickerToggle) return;

    songPickerMenu.hidden = true;
    songPickerToggle.setAttribute("aria-expanded", "false");
}

function setSelectedTrack(index, shouldPlay = false) {
    if (!spotifyTracks.length) return;

    selectedTrackIndex =
        (index + spotifyTracks.length) % spotifyTracks.length;

    updateSongSelector();

    const track = spotifyTracks[selectedTrackIndex];

    if (currentSongElement) {
        currentSongElement.textContent = track.name || "Untitled song";
    }

    if (currentArtistElement) {
        currentArtistElement.textContent =
            (track.artists || []).join(", ") || "Unknown artist";
    }

    if (shouldPlay) {
        playSpotifyTrack(track.uri);
    }
}

// -----------------------------------------
// GET SPOTIFY ACCESS TOKEN
// -----------------------------------------
async function getSpotifyToken() {
    const response = await fetch("/spotify/token");

    if (!response.ok) {
        throw new Error("Spotify account is not connected.");
    }

    const data = await response.json();

    if (!data.access_token) {
        throw new Error("Spotify access token is unavailable.");
    }

    return data.access_token;
}

// -----------------------------------------
// INITIALIZE SPOTIFY WEB PLAYBACK SDK
// -----------------------------------------
window.onSpotifyWebPlaybackSDKReady = async () => {
    try {
        const token = await getSpotifyToken();

        spotifyPlayer = new Spotify.Player({
            name: "Atasha's Portfolio Player",

            getOAuthToken: async (callback) => {
                try {
                    callback(await getSpotifyToken());
                } catch (error) {
                    console.error("Spotify token:", error);
                    setSpotifyStatus("Unable to refresh Spotify connection.");
                }
            },

            volume: 0.5
        });

        spotifyPlayer.addListener("ready", ({ device_id }) => {
            spotifyDeviceId = device_id;
            spotifyReady = true;

            setSpotifyStatus(
                "Spotify player connected! Choose a song below. 🎵"
            );

            setPlayerControlsEnabled(true);
            loadSpotifyPlaylist();
        });

        spotifyPlayer.addListener("not_ready", ({ device_id }) => {
            if (device_id === spotifyDeviceId) {
                spotifyReady = false;

                setSpotifyStatus(
                    "Spotify player disconnected. Reconnecting..."
                );

                setPlayerControlsEnabled(false);
            }
        });

        // Listen for playback changes.
        spotifyPlayer.addListener("player_state_changed", (state) => {
            if (!state) return;

            updateProgressBar(state);

            const track = state.track_window.current_track;
            if (!track) return;

            updateCurrentTrack(track);

            if (spotifyToggle) {
                spotifyToggle.textContent = state.paused ? "▶" : "Ⅱ";

                spotifyToggle.setAttribute(
                    "aria-label",
                    state.paused ? "Play" : "Pause"
                );
            }
        });

        spotifyPlayer.addListener("initialization_error", ({ message }) => {
            setSpotifyStatus("Spotify initialization error: " + message);
            console.error(message);
        });

        spotifyPlayer.addListener("authentication_error", ({ message }) => {
            setSpotifyStatus(
                "Spotify authentication error. Please reconnect your account."
            );

            console.error(message);
        });

        spotifyPlayer.addListener("account_error", ({ message }) => {
            setSpotifyStatus(
                "Spotify Premium is required for website playback."
            );

            console.error(message);
        });

        spotifyPlayer.addListener("playback_error", ({ message }) => {
            setSpotifyStatus("Playback error: " + message);
            console.error(message);
        });

        const connected = await spotifyPlayer.connect();

        if (!connected) {
            setSpotifyStatus(
                "Unable to connect to Spotify. Please refresh the page."
            );
        }

    } catch (error) {
        setSpotifyStatus("Please connect your Spotify account first.");
        console.error("Spotify initialization:", error);
    }
};

// -----------------------------------------
// LOAD SPOTIFY PLAYLIST
// -----------------------------------------
async function loadSpotifyPlaylist() {
    try {
        const response = await fetch("/spotify/playlist");

        if (!response.ok) {
            throw new Error("Unable to load playlist.");
        }

        const data = await response.json();

        spotifyTracks = data.tracks || [];

        if (!spotifyTracks.length) {
            updateSongSelector();
            setSpotifyStatus("Your Spotify playlist is empty.");
            return;
        }

        selectedTrackIndex = 0;

        updateSongSelector();

        setSpotifyStatus(
            `Loaded ${spotifyTracks.length} songs. Select a song and press play. 🎵`
        );

    } catch (error) {
        if (selectedSongTitle) {
            selectedSongTitle.textContent = "Unable to load playlist";
        }

        if (selectedSongArtist) {
            selectedSongArtist.textContent = "Please refresh the page";
        }

        setSpotifyStatus(
            "Unable to load your playlist. Please refresh the page."
        );

        console.error("Playlist loading:", error);
    }
}

// -----------------------------------------
// PLAY SELECTED SONG
// -----------------------------------------
async function playSpotifyTrack(trackUri) {
    if (!spotifyPlayer || !spotifyReady || !spotifyDeviceId) {
        setSpotifyStatus("Spotify player is not ready yet.");
        return;
    }

    if (!trackUri) return;

    try {
        setSpotifyStatus("Starting your song...");

        const response = await fetch("/spotify/play", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                device_id: spotifyDeviceId,
                track_uri: trackUri
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.error || "Unable to start playback."
            );
        }

        setSpotifyStatus("Now playing on your website! 🎵");

    } catch (error) {
        setSpotifyStatus(error.message);
        console.error("Spotify playback:", error);
    }
}

// -----------------------------------------
// SONG PICKER EVENTS
// -----------------------------------------
if (songPickerToggle) {
    songPickerToggle.addEventListener("click", () => {
        if (songPickerMenu?.hidden) {
            openSongPicker();
        } else {
            closeSongPicker();
        }
    });
}

document.addEventListener("click", (event) => {
    if (
        songPickerMenu &&
        !event.target.closest(".song-picker-wrap")
    ) {
        closeSongPicker();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeSongPicker();
    }
});

// -----------------------------------------
// PLAY / PAUSE
// -----------------------------------------
if (spotifyToggle) {
    spotifyToggle.addEventListener("click", async () => {
        if (!spotifyPlayer || !spotifyReady) return;

        try {
            if (!spotifyTracks.length) {
                setSpotifyStatus("Your playlist is still loading.");
                return;
            }

            const state = await spotifyPlayer.getCurrentState();

            if (!state) {
                await playSpotifyTrack(
                    spotifyTracks[selectedTrackIndex].uri
                );
            } else {
                await spotifyPlayer.togglePlay();
            }

        } catch (error) {
            console.error("Spotify toggle:", error);
        }
    });
}

// -----------------------------------------
// PREVIOUS TRACK
// -----------------------------------------
if (spotifyPrevious) {
    spotifyPrevious.addEventListener("click", async () => {
        if (!spotifyPlayer || !spotifyReady) return;

        try {
            await spotifyPlayer.previousTrack();
        } catch (error) {
            console.error("Previous track:", error);
        }
    });
}

// -----------------------------------------
// NEXT TRACK
// -----------------------------------------
if (spotifyNext) {
    spotifyNext.addEventListener("click", async () => {
        if (!spotifyPlayer || !spotifyReady) return;

        try {
            await spotifyPlayer.nextTrack();
        } catch (error) {
            console.error("Next track:", error);
        }
    });
}

// -----------------------------------------
// SEEK / FAST-FORWARD / REWIND
// -----------------------------------------
if (spotifySeek) {

    // Update displayed time while dragging.
    spotifySeek.addEventListener("input", () => {
        isSeeking = true;

        if (spotifyCurrentTime) {
            spotifyCurrentTime.textContent =
                formatSpotifyTime(Number(spotifySeek.value));
        }
    });

    // Change playback position after releasing slider.
    spotifySeek.addEventListener("change", async () => {
        if (!spotifyPlayer || !spotifyReady) {
            isSeeking = false;
            return;
        }

        try {
            const position = Number(spotifySeek.value);

            await spotifyPlayer.seek(position);

            setSpotifyStatus("Playback position updated.");

        } catch (error) {
            console.error("Unable to seek:", error);
            setSpotifyStatus("Unable to adjust playback position.");
        }

        isSeeking = false;
    });
}

// -----------------------------------------
// UPDATE CURRENTLY PLAYING SONG
// -----------------------------------------
function updateCurrentTrack(track) {
    const songTitle = track.name;

    const artistName = track.artists
        .map((artist) => artist.name)
        .join(", ");

    const songKey = track.uri || `${songTitle}-${artistName}`;

    if (currentSongElement) {
        currentSongElement.textContent = songTitle;
    }

    if (currentArtistElement) {
        currentArtistElement.textContent = artistName;
    }

    const matchingIndex = spotifyTracks.findIndex(
        (item) => item.uri === track.uri
    );

    if (
        matchingIndex >= 0 &&
        matchingIndex !== selectedTrackIndex
    ) {
        selectedTrackIndex = matchingIndex;
        updateSongSelector();
    }

    if (songKey !== currentTrackKey) {
        currentTrackKey = songKey;
        findLyrics(songTitle, artistName);
    }
}

// -----------------------------------------
// LYRICS LOOKUP THROUGH LRCLIB
// -----------------------------------------
async function findLyrics(songTitle, artistName) {
    if (!lyricsDisplay) return;

    const songKey = `${songTitle}-${artistName}`;

    if (songKey === lastSearchedSong) return;

    lastSearchedSong = songKey;

    const requestNumber = ++lyricsRequestNumber;

    lyricsDisplay.classList.remove("lyrics-overflow");

    lyricsDisplay.innerHTML =
        '<p class="lyrics-status">Searching for lyrics... ✨</p>';

    try {
        const url = new URL("https://lrclib.net/api/get");

        url.searchParams.set("track_name", songTitle);
        url.searchParams.set("artist_name", artistName);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Lyrics not found.");
        }

        const data = await response.json();

        if (requestNumber !== lyricsRequestNumber) return;

        let lyrics = data.plainLyrics;

        if (!lyrics && data.syncedLyrics) {
            lyrics = data.syncedLyrics
                .split("\n")
                .map((line) =>
                    line.replace(
                        /^\[\d{2}:\d{2}(?:\.\d{2,3})?\]\s*/,
                        ""
                    )
                )
                .filter((line) => line.trim() !== "")
                .join("\n");
        }

        if (!lyrics) {
            throw new Error("No lyrics available.");
        }

        const lyricsContainer = document.createElement("div");
        lyricsContainer.className = "lyrics-text";

        lyrics.split("\n").forEach((line) => {
            const paragraph = document.createElement("p");

            paragraph.textContent = line;

            lyricsContainer.appendChild(paragraph);
        });

        const source = document.createElement("small");

        source.className = "lyrics-source";
        source.textContent = "Lyrics provided by LRCLIB";

        lyricsDisplay.replaceChildren(
            lyricsContainer,
            source
        );

        setupLyricsScrolling();

    } catch (error) {
        if (requestNumber !== lyricsRequestNumber) return;

        lyricsDisplay.classList.remove("lyrics-overflow");

        lyricsDisplay.innerHTML = `
            <p class="lyrics-status">
                Sorry, lyrics for this song aren't available.
                You can still enjoy the music! 💗
            </p>
        `;

        console.log("Lyrics lookup:", error.message);
    }
}

// -----------------------------------------
// AUTOMATIC LYRICS SCROLLING
// -----------------------------------------
function setupLyricsScrolling() {
    if (!lyricsDisplay) return;

    const lyricsText = lyricsDisplay.querySelector(".lyrics-text");

    if (!lyricsText) {
        lyricsDisplay.classList.remove("lyrics-overflow");
        return;
    }

    lyricsDisplay.classList.remove("lyrics-overflow");

    // Reset the animation before measuring.
    lyricsText.style.animation = "none";
    lyricsText.style.setProperty("--lyrics-offset", "0px");

    requestAnimationFrame(() => {
        const containerHeight = lyricsDisplay.clientHeight;
        const contentHeight = lyricsText.scrollHeight;

        const distance = contentHeight - containerHeight;

        if (distance > 10) {
            // Negative distance moves lyrics upward.
            lyricsText.style.setProperty(
                "--lyrics-offset",
                `-${distance}px`
            );

            // Adjust scrolling speed here.
            const duration = Math.max(15, distance / 12);

            lyricsText.style.setProperty(
                "--lyrics-duration",
                `${duration}s`
            );

            lyricsDisplay.classList.add("lyrics-overflow");

            // Restart animation.
            lyricsText.style.animation = "";
        } else {
            lyricsDisplay.classList.remove("lyrics-overflow");
            lyricsText.style.transform = "translateY(0)";
        }
    });
}

// -----------------------------------------
// SURPRISE ME
// -----------------------------------------
function giveSurprise(mood) {
    const messages = {
        Happy: [
            "Keep that beautiful smile. You deserve every bit of happiness coming your way.",
            "Hold on to this moment. Little joys make life special."
        ],

        Sad: [
            "It's okay not to be okay. Give yourself time. You don't have to figure everything out today.",
            "Even the heaviest days eventually pass. Be gentle with yourself."
        ],

        Stressed: [
            "Take a deep breath. You are allowed to pause, rest, and try again.",
            "One step at a time. You don't need to finish everything all at once."
        ],

        Tired: [
            "Rest is not a waste of time. You deserve a break, too.",
            "You've done enough for today. Give yourself permission to recharge."
        ],

        Lost: [
            "It's okay if you don't know where you're going yet. Sometimes finding your way takes time.",
            "You don't need to have everything figured out. Keep taking small steps."
        ],

        Motivated: [
            "Keep going! Every small effort brings you closer to the person you want to become.",
            "Trust your progress. You're capable of more than you think."
        ],

        Loved: [
            "You are appreciated more than you know. Never forget how special you are.",
            "You deserve kindness, care, and all the love life has to offer."
        ],

        Hopeful: [
            "There are still beautiful things waiting for you. Keep believing in better days.",
            "A new beginning can start with one small step. Don't lose hope."
        ]
    };

    const choices = messages[mood];

    if (!choices) return;

    const message =
        choices[Math.floor(Math.random() * choices.length)];

    const messageBox =
        document.getElementById("surprise-message");

    if (!messageBox) return;

    messageBox.replaceChildren();

    const icon = document.createElement("span");
    icon.textContent = "💌";

    const heading = document.createElement("strong");
    heading.textContent = "A LITTLE MESSAGE FOR YOU";

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    const footer = document.createElement("small");
    footer.textContent = "Sending you a little sunshine ✨";

    messageBox.append(
        icon,
        heading,
        paragraph,
        footer
    );

    messageBox.classList.add("revealed");
}

// -----------------------------------------
// RESIZE HANDLING
// -----------------------------------------
window.addEventListener("resize", setupLyricsScrolling);
