const themes = {
    food: {
        cover: "images/food/plate.svg",
        folder: "images/food/",
        images: ["avocado.svg", "bubbletea.svg", "burger.svg", "cookie.svg", "croissant.svg", 
            "donut.svg", "dumpling.svg", "fries.svg", "hotdog.svg", "icecream.svg", 
            "pizza.svg", "ramen.svg", "strawberry.svg", "sushi.svg", "taco.svg", "watermelon.svg"]
    }
};

const boardSizes = {
    easy:   { rows: 3, cols: 4 },
    medium: { rows: 4, cols: 5 },
    hard:   { rows: 5, cols: 6 }
};

const correctSound = "images/correct.wav";
const wrongSound = "images/wrong.wav";
const startScreen = document.querySelector("#start-screen");
const playScreen = document.querySelector("#play-screen");
const gameoverScreen = document.querySelector("#gameover-screen");
const startButton = document.querySelector("#start-button");
const againButton = document.querySelector("#again-button");
const settingsButton = document.querySelector("#settings-button");
const board = document.querySelector("#board");
const timerDisplay = document.querySelector("#timer");
const yourTime = document.querySelector("#your-time");
const bestTime = document.querySelector("#best-time");
const newBest = document.querySelector("#new-best");
const nameForm = document.querySelector("#name-form");
const playerName = document.querySelector("#player-name");
const nameError = document.querySelector("#name-error");
const leaderboardList = document.querySelector("#leaderboard");

let firstCard = null; 
let lockBoard = false;
let matchedPairs = 0;
let totalPairs = 0;
let seconds = 0;
let timerId = null;
let flipBackId = null;
let difficulty = "easy";
let lastTime = 0;

function showScreen(screen) {
    startScreen.classList.add("hidden");
    playScreen.classList.add("hidden");
    gameoverScreen.classList.add("hidden");
    screen.classList.remove("hidden");
}

function loadSettings() {
    const savedDifficulty = localStorage.getItem("matchDifficulty");
    const savedTheme = localStorage.getItem("matchTheme");
    if (savedDifficulty !== null && boardSizes[savedDifficulty]) {
        document.querySelector("#" + savedDifficulty).checked = true;
    }
    if (savedTheme !== null && themes[savedTheme]) {
        document.querySelector("#" + savedTheme).checked = true;
    }
}

function getChecked(name) {
    return document.querySelector("input[name='" + name + "']:checked").value;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}

function startGame() {
    difficulty = getChecked("difficulty");
    const themeName = getChecked("theme");
    localStorage.setItem("matchDifficulty", difficulty);
    localStorage.setItem("matchTheme", themeName);
    const theme = themes[themeName];
    const size = boardSizes[difficulty];
    clearInterval(timerId);
    clearTimeout(flipBackId);
    firstCard = null;
    lockBoard = false;
    matchedPairs = 0;
    totalPairs = (size.rows * size.cols) / 2;
    seconds = 0;
    timerDisplay.textContent = seconds;

    const picked = shuffle(theme.images.slice()).slice(0, totalPairs);
    let deck = [];
    for (let i = 0; i < picked.length; i++) {
        deck.push(picked[i]);
        deck.push(picked[i]);
    }
    deck = shuffle(deck);

    board.innerHTML = "";
    board.className = difficulty;
    board.style.gridTemplateColumns = "repeat(" + size.cols + ", var(--card-size))";
    for (let i = 0; i < deck.length; i++) {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.image = deck[i];
        const inner = document.createElement("div");
        inner.classList.add("card-inner");
        const cover = document.createElement("img");
        cover.classList.add("card-cover");
        cover.src = theme.cover;
        cover.alt = "hidden token";
        const secret = document.createElement("img");
        secret.classList.add("card-secret");
        secret.src = theme.folder + deck[i];
        secret.alt = "";
        inner.appendChild(cover);
        inner.appendChild(secret);
        card.appendChild(inner);
        card.addEventListener("click", clickCard);
        board.appendChild(card);
    }
    showScreen(playScreen);
    startTimer();
}

function startTimer() {
    timerId = setInterval(function () {
        seconds++;
        timerDisplay.textContent = seconds;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerId);
}

function clickCard() {
    const card = this;
    if (lockBoard) {
        return;
    }
    if (card.classList.contains("uncovered") || card.classList.contains("matched")) {
        return;
    }
    card.classList.add("flipped");
    card.classList.add("uncovered");

    if (firstCard === null) {
        firstCard = card;
        return;
    }

    if (firstCard.dataset.image === card.dataset.image) {
        firstCard.classList.remove("uncovered");
        card.classList.remove("uncovered");
        firstCard.classList.add("matched");
        card.classList.add("matched");
        firstCard = null;
        playSound(correctSound);
        matchedPairs++;
        if (matchedPairs === totalPairs) {
            endGame();
        }
    } else {
        lockBoard = true;
        playSound(wrongSound);
        const first = firstCard;
        flipBackId = setTimeout(function () {
            first.classList.remove("flipped");
            card.classList.remove("flipped");
            first.classList.remove("uncovered");
            card.classList.remove("uncovered");
            firstCard = null;
            lockBoard = false;
        }, 1000);
    }
}

function playSound(file) {
    const sound = new Audio(file);
    sound.play();
}

function endGame() {
    stopTimer(); 
    lockBoard = true;
    lastTime = seconds;
    setTimeout(showGameOver, 1200);
}

function showGameOver() {
    yourTime.textContent = lastTime;
    const bestKey = "bestTime_" + difficulty;
    const savedBest = localStorage.getItem(bestKey);
    if (savedBest === null || lastTime < Number(savedBest)) {
        localStorage.setItem(bestKey, lastTime);
        bestTime.textContent = lastTime + " (" + difficulty + ")";
        newBest.classList.remove("hidden");
    } else {
        bestTime.textContent = savedBest + " (" + difficulty + ")";
        newBest.classList.add("hidden");
    }
    const leaders = getLeaderboard();
    if (leaders.length < 3 || lastTime < leaders[leaders.length - 1].time) {
        nameForm.classList.remove("hidden");
        playerName.value = "";
        playerName.style.backgroundColor = "";
        nameError.textContent = "";
    } else {
        nameForm.classList.add("hidden");
    }
    showLeaderboard();
    showScreen(gameoverScreen);
}

function getLeaderboard() {
    const saved = localStorage.getItem("leaderboard");
    if (saved === null) {
        return [];
    }
    return JSON.parse(saved);
}

function showLeaderboard() {
    const leaders = getLeaderboard();
    leaderboardList.innerHTML = "";
    if (leaders.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No scores yet";
        empty.style.listStyle = "none";
        leaderboardList.appendChild(empty);
        return;
    }
    for (let i = 0; i < leaders.length; i++) {
        const item = document.createElement("li");
        item.textContent = leaders[i].name + " - " + leaders[i].time + " sec (" + leaders[i].level + ")";
        leaderboardList.appendChild(item);
    }
}

nameForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = playerName.value.trim();
    if (name === "") {
        playerName.style.backgroundColor = "#ffd6d6";
        nameError.textContent = "Please enter your name.";
        playerName.focus();
        return;
    }
    let leaders = getLeaderboard();
    leaders.push({ name: name, time: lastTime, level: difficulty });
    leaders.sort(function (a, b) {
        return a.time - b.time;
    });
    leaders = leaders.slice(0, 3);
    localStorage.setItem("leaderboard", JSON.stringify(leaders));
    nameForm.classList.add("hidden");
    showLeaderboard();
});

startButton.addEventListener("click", startGame);
againButton.addEventListener("click", startGame);
settingsButton.addEventListener("click", function () {
    showScreen(startScreen);
});
loadSettings();