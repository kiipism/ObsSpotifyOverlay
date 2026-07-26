# Spotify OBS Overlay

A free, open-source Spotify overlay for OBS Studio.

Display your currently playing Spotify track with a clean, customizable design. The overlay is fully editable and free to use.

**Spotify Premium is required.**

---

## Preview

![Spotify OBS Overlay](images/overlay-example.png)

---

## Features

- Open source and free to use
- OBS Studio support
- Editable overlay design
- Album based changing colors
- Lightweight built for performance

---

# Installation

## Requirements

- OBS Studio
- Spotify Premium account
- Node.js

---

## 1. Clone The Repository

Clone the project:

    git clone https://github.com/kiipism/ObsSpotifyOverlay.git

Open the folder:

    cd ObsSpotifyOverlay

---

## 2. Create Spotify App

Go to:

https://developer.spotify.com/dashboard

1. Create a new app.
2. Enable:

    WEB API
    Web Playback SDK

3. Add this Redirect URI:

    http://127.0.0.1:3000/callback

4. Save your changes.

---

## 3. Configure

Add your Spotify credentials too the .env.example and remove .example from the file, file is located under /server/:

    Client ID
    Client Secret

Set your Redirect URI:

    http://127.0.0.1:3000/callback

---

## 4. Start The Overlay

Install dependencies:

    go into CMD and cd into cd spotify-overlay/sever
    
    npm install

To Run the overlay:

    node server.js

if everything was done correctly You now can go to.

    http://127.0.0.1:3000/login

and login and then see your music live in the overlay

---

# Add To OBS

1. Open OBS Studio.
2. Add a Browser Source.
3. set the url to http://127.0.0.1:3000
5. Set your desired resolution.
6. Position it in your scene.

Recommended and tested on:

    1920x1080

---

## License

Free to use, modify, and share.

Created for the streaming community.
