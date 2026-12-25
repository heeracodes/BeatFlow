

let currentsong = new Audio();
let activeFolder;
let songs;

// अपने सभी एल्बम फोल्डर के नाम यहाँ रखें
const albumFolders = ["bgm", "Chill", "Happy", "mphonk", "ncs", "Phonk"];

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const formattedMinutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const formattedSeconds = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${formattedMinutes}:${formattedSeconds};`
}

async function getsongs(folder) {
    activeFolder = folder;
    // अब यह 127.0.0.1 की जगह सीधे info.json से गाने उठाएगा
    let a = await fetch(`/${folder}/info.json`);
    let response = await a.json();
    songs = response.songs || [];

    // प्लेलिस्ट में सारे गाने दिखाएं
    let songUL = document.querySelector(".songlist").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li>
            <img src="img/music.svg" alt="">
            <div class="info">
                <div>${song.replaceAll("%20", " ")}</div>
                <div>Heerak</div>
            </div>
            <div class="playnow">
                <span>PlayNow</span>
                <img src="img/play.svg" alt="">
            </div>
        </li>`;
    }

    // हर गाने पर क्लिक करने का इवेंट लगाएं
    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
        });
    });

    return songs;
}

const playMusic = (track, pause = false) => {
    currentsong.src = `/${activeFolder}/` + track;
    if (!pause) {
        currentsong.play();
        play.src = "img/pause.svg";
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

async function displayAlbums() {
    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const albumfolder of albumFolders) {
        try {
            let a = await fetch(`/songs/${albumfolder}/info.json`);
            let response = await a.json();

            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${albumfolder}" class="card">
                <div class="imagecontainer">
                <div class = "play">
                    <svg xmlns="http://w3.org" role="img" aria-label="Play" width="48" height="48" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="12" fill="#1ED760" />
                        <path fill="#000000" transform="translate(4.8, 4.8) scale(0.6)" d="m7.05 3.606 13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606" />
                    </svg>
                </div>
                <img aria-hidden="false" draggable="false" loading="lazy" src="/songs/${albumfolder}/cover.jpg" alt="">
                </div>
                <h3>${response.title}</h3>
                <p>${response.description}</p>
            </div>`;
        } catch (err) {
            console.log("Folder skipped:", albumfolder);
        }
    }

    // कार्ड पर क्लिक करने पर प्लेलिस्ट लोड करें
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`);
            if (songs.length > 0) {
                playMusic(songs[0]);
            }
        });
    });
}

async function main() {
    // शुरुआत में ncs के गाने लोड करें
    await getsongs("songs/ncs");
    if (songs.length > 0) {
        playMusic(songs[0], true);
    }

    // पेज पर सभी एल्बम दिखाएं
    await displayAlbums();

    // Play, Previous और Next बटन
    play.addEventListener("click", () => {
        if (currentsong.paused) {
            currentsong.play();
            play.src = "img/pause.svg";
        } else {
            currentsong.pause();
            play.src = "img/play.svg";
        }
    });

    currentsong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentsong.currentTime)} / ${secondsToMinutesSeconds(currentsong.duration)}`;
        document.querySelector(".circle").style.left = (currentsong.currentTime / currentsong.duration) * 100 + "%";
    });

    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width);
        document.querySelector(".circle").style.left = percent * 100 + "%";
        currentsong.currentTime = ((currentsong.duration) * percent);
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    previous.addEventListener("click", () => {
        let currentTrack = decodeURI(currentsong.src.split("/").slice(-1)[0]);
        let index = songs.indexOf(currentTrack);
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1]);
        }
    });
    next.addEventListener("click", () => {
        currentsong.pause();
        let currentTrack = decodeURI(currentsong.src.split("/").slice(-1)[0]);
        let index = songs.indexOf(currentTrack);
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        }
    });

    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        currentsong.volume = parseInt(e.target.value) / 100;
    });

    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg");
            currentsong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        } else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg");
            currentsong.volume = .15;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    });
    // add event listner to search bar 
    document.querySelector(".search").addEventListener("click", () => {
        let inputBox = document.querySelector(".input")

        if (inputBox.style.display == "none") {
            document.querySelector(".input").style.display = "inline"
            inputBox.focus()
        }
        else {
            document.querySelector(".input").style.display = "none"
        }

    })
    document.querySelector(".input").addEventListener("input", (e) => {
        let searchText = e.target.value.toLowerCase()
        document.querySelectorAll(".songlist li").forEach(song =>{
            let text = song.innerHTML.toLowerCase()
            if (text.includes(searchText)) {
                song.style.display = "flex"
            } else {
                song.style.display = "none"
            }
        })

    })

}

main();

