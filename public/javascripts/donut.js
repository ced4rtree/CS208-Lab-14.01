const DONUT_ROT_PER_SEC = 0.1;

const spinDonut = () => {
    let donutImg = document.querySelector("#spinning-donut");
    const startTime = Date.now();
    setInterval(() => {
        let timeDiff = (Date.now() - startTime) / 1000;
        let rotation = (timeDiff * DONUT_ROT_PER_SEC) % 10;
        donutImg.style.transform = `rotate(${rotation * 360}deg)`;
    }, 20);
}

addEventListener("DOMContentLoaded", spinDonut);
