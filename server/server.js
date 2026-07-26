require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;

const TOKEN_FILE = "./spotify-token.json";

let accessToken = null;
let refreshToken = null;

// Track song state for change detection
let lastTrackId = null;
let lastPlayingState = null;
let lastTitle = null;
let lastArtist = null;


if (fs.existsSync(TOKEN_FILE)) {

    const saved =
        JSON.parse(
            fs.readFileSync(TOKEN_FILE)
        );

    refreshToken =
        saved.refreshToken;

    console.log(
        "Spotify session loaded"
    );

}


app.use(
    express.static(
        path.join(__dirname, "../overlay")
    )
);


app.get("/login", (req, res) => {

    const scopes = [
        "user-read-currently-playing",
        "user-read-playback-state"
    ].join(" ");


    const url =
        "https://accounts.spotify.com/authorize?" +
        new URLSearchParams({

            client_id: CLIENT_ID,

            response_type: "code",

            redirect_uri: REDIRECT_URI,

            scope: scopes

        });


    res.redirect(url);

});


app.get("/callback", async (req, res) => {

    const code = req.query.code;


    const response = await fetch(
        "https://accounts.spotify.com/api/token",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/x-www-form-urlencoded",

                "Authorization":
                    "Basic " +
                    Buffer
                    .from(
                        `${CLIENT_ID}:${CLIENT_SECRET}`
                    )
                    .toString("base64")

            },


            body: new URLSearchParams({

                grant_type:
                    "authorization_code",

                code,

                redirect_uri:
                    REDIRECT_URI

            })

        }
    );


    const data =
        await response.json();


    accessToken =
        data.access_token;


    refreshToken =
        data.refresh_token;


    fs.writeFileSync(
        TOKEN_FILE,
        JSON.stringify({
            refreshToken
        })
    );


    console.log(
        "Spotify login saved"
    );


    res.redirect("/");

});


async function refreshAccessToken() {

    if (!refreshToken)
        return;


    const response = await fetch(
        "https://accounts.spotify.com/api/token",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/x-www-form-urlencoded",

                "Authorization":
                    "Basic " +
                    Buffer
                    .from(
                        `${CLIENT_ID}:${CLIENT_SECRET}`
                    )
                    .toString("base64")

            },


            body: new URLSearchParams({

                grant_type:
                    "refresh_token",

                refresh_token:
                    refreshToken

            })

        }
    );


    const data =
        await response.json();


    accessToken =
        data.access_token;


    console.log(
        "Spotify token refreshed"
    );

}


app.get("/current-song", async (req, res) => {


    if (!accessToken) {

        await refreshAccessToken();

    }


    if (!accessToken) {

        return res.json({
            playing: false
        });

    }


    const response = await fetch(
        "https://api.spotify.com/v1/me/player/currently-playing",
        {

            headers: {

                Authorization:
                    `Bearer ${accessToken}`

            }

        }
    );


    if (response.status === 204) {

        return res.json({
            playing: false
        });

    }


    const data =
        await response.json();


    if (!data.item) {

        return res.json({
            playing: false
        });

    }

    // Track state for change detection
    const trackId = data.item.id || data.item.uri;
    const title = data.item.name;
    const artist = data.item.artists.map(a => a.name).join(", ");
    const isPlaying = data.is_playing;

    // Log song changes
    if (trackId !== lastTrackId) {
        console.log(`Song Change: "${title}" by ${artist}`);
        lastTrackId = trackId;
        lastTitle = title;
        lastArtist = artist;
    }

    // Log play/pause changes
    if (isPlaying !== lastPlayingState && lastPlayingState !== null) {
        console.log(`${isPlaying ? 'Song Resumed' : 'Song Paused'} "${title}" by ${artist}`);
    }
    lastPlayingState = isPlaying;

    res.json({

        playing:
            data.is_playing,

        title:
            data.item.name,

        artist:
            data.item.artists
            .map(
                a => a.name
            )
            .join(", "),

        image:
            data.item.album.images[0].url,

        progress:
            data.progress_ms,

        duration:
            data.item.duration_ms

    });


});


app.listen(3000, () => {

    console.log(
        "Spotify overlay Made By kiipism\n\n\nLogin at http://127.0.0.1:3000/login to connect your Spotify account\n\n\nThen refresh the overlay page to see your current song"
    );


    refreshAccessToken();

});