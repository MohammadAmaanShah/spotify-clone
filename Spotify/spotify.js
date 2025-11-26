document.addEventListener("DOMContentLoaded", async function () {
  function formatTime(seconds) {
    const totalSeconds = Math.floor(seconds);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;

    const formattedMins = String(mins).padStart(2, "0");
    const formattedSecs = String(secs).padStart(2, "0");

    return `${formattedMins}:${formattedSecs}`;
  }
  let playMusic;
  let songs = [];
  let currFolder;
  async function getSongs(folder) {
    currFolder = folder;

    let a = await fetch(
      `http://127.0.0.1:5501/songs%20of%20Spotify/${currFolder}`
    );
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    songs = [];

    for (let i = 0; i < as.length; i++) {
      const href = as[i].getAttribute("href");
      if (href && href.endsWith(".mp3")) {
        songs.push(
          new URL(href, "http://127.0.0.1:5501").href.split(`/songs/`)[1]
        );
      }
    }

    //console.log(songs);
    let Ulsongs = document
      .querySelector(".songList")
      .getElementsByTagName("ul")[0];
    Ulsongs.innerHTML = " ";
    for (const song of songs) {
      Ulsongs.innerHTML =
        Ulsongs.innerHTML +
        `<li>  
                <img src="SVG/music2.svg" alt="image">
                <div class="Info">
                  <div> ${song.replaceAll("%20", " ")}</div>
                  <div>Artist Name</div>
                </div>
                <div class="playNow">
                  <span>Play Now</span>
                  <img src="SVG/music.svg" alt="icon">

                </div>
             </li>`;
    }

    // attach event listener to each song
    Array.from(
      document.querySelector(".songList").getElementsByTagName("li")
    ).forEach((e) => {
      e.addEventListener("click", () => {
        playMusic(e.querySelector(".Info").firstElementChild.innerHTML.trim());
        console.log(e.querySelector(".Info").firstElementChild.innerHTML);
      });
    });
    return songs;
  }
  await getSongs();
  console.log(songs);

  async function displayAlbum() {
    let a = await fetch(`http://127.0.0.1:5501/songs%20of%20Spotify/songs`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;
    console.log(div);
    let ancher = div.getElementsByTagName("a");
    console.log(ancher);

    Array.from(ancher).forEach((e) => {
      // console.log("Href:", e.href); // check what href contains
      if (e.href.includes(".html")) {
        console.log(e.href.split("/").slice(-1)[0]);
      }
    });
  }
  displayAlbum();

  let currentsong = new Audio();
  async function main() {
    songs = await getSongs(`a.html`);

    // attach event listner to play , next and previous
    const play = document.getElementById("playButton");

    playMusic = (track, pause = false) => {
      currentsong.src =
        " http://127.0.0.1:5501/songs%20of%20Spotify/songs/" + track;
      if (!pause) {
        currentsong.play();
        play.src = "SVG/pause.svg";
      }

      document.querySelector(".songInfo").innerHTML = decodeURI(track);
      //console.log(currentsong);
      document.querySelector(".songTime").innerHTML = "00:00:00";
    };
    //////////////////////////////////////
    playMusic(songs[0], true);
    /////////////////////////////////////
    play.addEventListener("click", () => {
      if (currentsong.paused) {
        play.src = "SVG/pause.svg";
        currentsong.play();
      } else {
        play.src = "SVG/play.svg";
        currentsong.pause();
      }
    });

    // update current time

    currentsong.addEventListener("timeupdate", () => {
      document.querySelector(".songTime").innerHTML = `${formatTime(
        currentsong.currentTime
      )}
      ${formatTime(currentsong.duration)}`;

      document.querySelector(".circle").style.left =
        (currentsong.currentTime / currentsong.duration) * 100 + "%";
    });

    //add event listner to seek bar !important
    document.querySelector(".seekBar").addEventListener("click", (e) => {
      let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;

      document.querySelector(".circle").style.left = percent + "%";

      currentsong.currentTime = (currentsong.duration * percent) / 100;
    });
    //add event listner to the ham berger
    document.querySelector(".hamberger").addEventListener("click", () => {
      document.querySelector(".left").style.left = "0";
    });

    // add event listner for hamberger
    document.querySelector(".close").addEventListener("click", () => {
      document.querySelector(".left").style.left = "-100%";
    });
    // add event listner to next and previous button
    document.getElementById("previous").addEventListener("click", function () {
      let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
      console.log(songs, index);
      if (index - 1 >= 0) {
        playMusic(songs[index - 1]);
      }
    });
    document.getElementById("next").addEventListener("click", function () {
      let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
      console.log(songs, index);
      if (index + 1 < songs.length - 1) {
        playMusic(songs[index + 1]);
      }
    });

    // add event listner to the volume button
    document
      .querySelector(".range")
      .getElementsByTagName("input")[0]
      .addEventListener("change", (e) => {
        console.log(e.target.value);
        currentsong.volume = parseInt(e.target.value) / 100;
      });

    // create dynamic albums
    Array.from(document.querySelectorAll(".card")).forEach((e) => {
      // console.log(e);

      e.addEventListener("click", async (item) => {
        songs = await getSongs(item.currentTarget.dataset.folder);
      });
    });

    document.querySelector(".volume").addEventListener("click", (e) => {
      console.log(e.target);

      if (e.target.src.includes("SVG/volume.svg")) {
        e.target.src = e.target.src.replace("SVG/volume.svg", "SVG/mute.svg");
        currentsong.volume = 0;
        document
          .querySelector(".range")
          .getElementsByTagName("input")[0].value = 0;
      } else {
        e.target.src = e.target.src.replace("SVG/mute.svg", "SVG/volume.svg");
        currentsong.volume = 0.3;
        document
          .querySelector(".range")
          .getElementsByTagName("input")[0].value = 30;
      }
    });
  }

  const elem = document.querySelector("#cursor");

  document.body.addEventListener("mousemove", (e) => {
    const boundRect = elem.getBoundingClientRect();
    elem.style.top = e.pageY - boundRect.height / 2 + "px";
    elem.style.left = e.pageX - boundRect.width / 2 + "px";
    console.log(e.pageY);
  });
  main();
});
