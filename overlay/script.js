const elements = {
    overlay: document.getElementById("overlay"),
    title: document.getElementById("song-title"),
    artist: document.getElementById("artist"),
    album: document.getElementById("album-art"),
    status: document.getElementById("player-status"),
    progress: document.getElementById("progress"),
    currentTime: document.getElementById("current-time"),
    duration: document.getElementById("duration")
};

let currentProgress = 0;
let currentDuration = 0;
let isPlaying = false;
let currentTrackId = null;
let lastUpdateTime = Date.now();

async function updateSong() {
    try {
        const response = await fetch("/current-song", {
            cache: "no-store"
        });

        const song = await response.json();

        if (!song.title) {
            elements.overlay.classList.remove("visible");
            return;
        }

        elements.title.textContent = song.title;
        elements.artist.textContent = song.artist;
        elements.album.alt = song.title;

        const isGif = song.image && song.image.toLowerCase().includes(".gif");
        elements.album.classList.toggle("animated", isGif);

        if (song.image && elements.album.src !== song.image) {
            elements.album.crossOrigin = "anonymous";
            elements.album.src = song.image;

            elements.album.onload = () => {
                try {
                    const color = getImageAverageColor(elements.album);
                    applyAlbumTheme(color);
                } catch {
                    applyDefaultTheme();
                }
            };

            elements.album.onerror = () => applyDefaultTheme();
        }

        elements.status.textContent = song.playing ? "Now Playing" : "Paused";
        elements.overlay.classList.add("visible");

        const trackId = song.title + "|" + song.artist;

        if (trackId !== currentTrackId) {
            currentTrackId = trackId;
            currentProgress = song.progress || 0;
        } else {
            currentProgress = song.progress || 0;
        }

        currentDuration = song.duration || 0;
        isPlaying = song.playing;
        lastUpdateTime = Date.now();

        updateDisplay();

    } catch (error) {
        console.error("Spotify Overlay Error:", error);
    }
}

function updateDisplay() {
    let displayProgress = currentProgress;

    if (isPlaying) {
        displayProgress = Math.min(
            currentProgress + (Date.now() - lastUpdateTime),
            currentDuration
        );
    }

    if (!isPlaying) {
        elements.currentTime.textContent = "⏸ PAUSED";
    } else {
        elements.currentTime.textContent = formatTime(displayProgress);
    }

    elements.duration.textContent = formatTime(currentDuration);

    const percent = currentDuration
        ? (displayProgress / currentDuration) * 100
        : 0;

    elements.progress.style.width =
        `${Math.min(Math.max(percent, 0), 100)}%`;
}

function applyDefaultTheme() {
    document.documentElement.style.setProperty("--overlay-bg", "#020202");
    document.documentElement.style.setProperty("--overlay-border", "rgba(255, 255, 255, 0.05)");
    document.documentElement.style.setProperty("--overlay-shadow", "rgba(0, 0, 0, 0.85)");
    document.documentElement.style.setProperty("--progress-bg", "rgba(29, 185, 84, 0.12)");
    document.documentElement.style.setProperty("--progress-start", "#1DB954");
    document.documentElement.style.setProperty("--progress-end", "#70FF95");
    document.documentElement.style.setProperty("--progress-glow", "rgba(29, 185, 84, 0.35)");
    document.documentElement.style.setProperty("--time-text", "#e8f7e8");
    document.documentElement.style.setProperty("--title-color", "#b8f2b8");
}

function applyAlbumTheme(rgb) {
    const [r, g, b] = rgb;
    const [h, s, l] = rgbToHsl(r, g, b);

    const overlayColor = `rgb(${Math.max(Math.round(r * 0.16), 6)}, ${Math.max(Math.round(g * 0.16), 6)}, ${Math.max(Math.round(b * 0.16), 6)})`;
    const borderColor = `rgba(${r}, ${g}, ${b}, 0.10)`;
    const shadowColor = `rgba(${r}, ${g}, ${b}, 0.65)`;
    const timeColor = `hsl(${h}, ${Math.min(s + 40, 100)}%, 88%)`;
    const progressBg = `rgba(${Math.round(r * 0.08)}, ${Math.round(g * 0.08)}, ${Math.round(b * 0.08)}, 0.55)`;

    const startLightness = Math.max(35, Math.min(l + 12, 60));
    const endLightness = Math.max(45, Math.min(l + 22, 75));

    const brightStart = `hsl(${h}, ${Math.min(s + 15, 100)}%, ${startLightness}%)`;
    const brightEnd = `hsl(${h}, ${Math.min(s + 10, 100)}%, ${endLightness}%)`;

    const progressGlow = `rgba(${Math.min(r + 50, 255)}, ${Math.min(g + 50, 255)}, ${Math.min(b + 50, 255)}, 0.45)`;
    const titleColor = `hsl(${h}, ${Math.min(s + 35, 100)}%, 76%)`;

    document.documentElement.style.setProperty("--overlay-bg", overlayColor);
    document.documentElement.style.setProperty("--overlay-border", borderColor);
    document.documentElement.style.setProperty("--overlay-shadow", shadowColor);
    document.documentElement.style.setProperty("--progress-bg", progressBg);
    document.documentElement.style.setProperty("--progress-start", brightStart);
    document.documentElement.style.setProperty("--progress-end", brightEnd);
    document.documentElement.style.setProperty("--progress-glow", progressGlow);
    document.documentElement.style.setProperty("--time-text", timeColor);
    document.documentElement.style.setProperty("--title-color", titleColor);
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0;
    let s = 0;

    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;

        s = l > 0.5
            ? d / (2 - max - min)
            : d / (max + min);

        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;

            case g:
                h = (b - r) / d + 2;
                break;

            case b:
                h = (r - g) / d + 4;
                break;
        }

        h /= 6;
    }

    return [
        Math.round(h * 360),
        Math.round(s * 100),
        Math.round(l * 100)
    ];
}

function getImageAverageColor(img) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 16;
    canvas.height = 16;

    ctx.drawImage(img, 0, 0, 16, 16);

    const imageData = ctx
        .getImageData(0, 0, 16, 16)
        .data;

    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;

    for (let i = 0; i < imageData.length; i += 4) {
        const alpha = imageData[i + 3] / 255;

        if (alpha > 0.5) {
            r += imageData[i];
            g += imageData[i + 1];
            b += imageData[i + 2];
            count++;
        }
    }

    if (!count) {
        return [29, 185, 84];
    }

    return [
        Math.round(r / count),
        Math.round(g / count),
        Math.round(b / count)
    ];
}

function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${remaining.toString().padStart(2, "0")}`;
}

updateSong();

setInterval(updateDisplay, 1000);

setInterval(updateSong, 3000)