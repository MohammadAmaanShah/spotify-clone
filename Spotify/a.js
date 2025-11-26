document.addEventListener('DOMContentLoaded', function () {
  async function main() {
    // 1. Fetch the external HTML
    const res = await fetch("http://127.0.0.1:5501/all.html");
    const htmlText = await res.text();

    // 2. Parse the HTML using DOMParser
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, "text/html");

    // 3. Extract all <a> tags
    const links = doc.querySelectorAll("a");

    // 4. Log or append them to current page
    const container = document.getElementById("links");
    links.forEach(link => {
      const clone = link.cloneNode(true); // optional: to safely move it
      container.appendChild(clone);
    });
  }

  main();
});

//////////////////////////////////////////////////////////////////////////
document.addEventListener('DOMContentLoaded', function () {


    async function getSongs() {
        let a = await fetch("http://127.0.0.1:5500/all.html");
        let response = await a.text();
        // console.log(response);
        let div = document.createElement('div')
        div.innerHTML = response;
        let as = div.getElementsByTagName('a');
        let songs = [];
        for (let index = 0; index < as.length; index++) {
            const element = as[index];
            if (element.href.endsWith("mp3")) {
                songs.push(element.href)

            }
            return songs;


        };
    }
    async function main() {
        let songs = await getSongs();
        console.log(songs)

        var audio = new Audio(songs[0]);
        audio.play();
    }
    main()






})