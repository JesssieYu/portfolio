const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const startButton = document.getElementById("startButton");
const enterScreen = document.getElementById("enterScreen");

let w, h, dpr;
let audio, audioContext, analyser, dataArray;
let audioLevel = 20;
let audioReady = false;

const mouse = { x: 0, y: 0, active: false };

const symbols = [
  "π", "∞", "∑", "√x", "x²", "y=mx+b", "f(x)",
  "3.14", "Δ", "θ", "∫", "log(x)", "y=sin(x)"
];

const pieces = [];

function resize() {
  dpr = window.devicePixelRatio || 1;
  w = window.innerWidth;
  h = window.innerHeight;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

class Piece {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.text = symbols[Math.floor(Math.random() * symbols.length)];
    this.size = 16 + Math.random() * 34;
    this.vx = (Math.random() - 0.5) * 3;
    this.vy = (Math.random() - 0.5) * 3;
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.04;
  }

  update() {
    let dx = this.x - mouse.x;
    let dy = this.y - mouse.y;
    let dist = Math.sqrt(dx * dx + dy * dy);

    if (mouse.active && dist > 0 && dist < 170) {
      this.vx += (dx / dist) * 0.25;
      this.vy += (dy / dist) * 0.25;
    }

    this.x += this.vx + (Math.random() - 0.5) * audioLevel * 0.04;
    this.y += this.vy + (Math.random() - 0.5) * audioLevel * 0.04;
    this.angle += this.spin;

    this.vx *= 0.99;
    this.vy *= 0.99;

    if (this.x < -150 || this.x > w + 150 || this.y < -150 || this.y > h + 150) {
      this.reset();
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.font = this.size + "px Georgia";
    ctx.fillStyle = "rgba(225,235,255,0.76)";
    ctx.shadowColor = "rgba(130,160,255,0.8)";
    ctx.shadowBlur = 12;
    ctx.fillText(this.text, 0, 0);

    ctx.restore();
  }
}

function setupPieces() {
  pieces.length = 0;

  for (let i = 0; i < 90; i++) {
    pieces.push(new Piece());
  }
}

function setupAudio() {
  audio = new Audio("audio/confusion.mp3");
  audio.loop = true;
  audio.volume = 0.35;

  audioContext = new AudioContext();
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;

  const source = audioContext.createMediaElementSource(audio);
  source.connect(analyser);
  analyser.connect(audioContext.destination);

  dataArray = new Uint8Array(analyser.frequencyBinCount);

  audio.play()
    .then(function () {
      audioReady = true;
    })
    .catch(function () {
      audioReady = false;
      audioLevel = 30;
      console.log("Audio did not play. Check the audio file.");
    });
}

function getAudio() {
  if (!audioReady || !analyser) {
    audioLevel = 25;
    return;
  }

  analyser.getByteFrequencyData(dataArray);

  let sum = 0;

  for (let i = 0; i < dataArray.length; i++) {
    sum += dataArray[i];
  }

  audioLevel = sum / dataArray.length;
}

function drawBackground() {
  ctx.fillStyle = "rgba(5,7,18,0.28)";
  ctx.fillRect(0, 0, w, h);
}

function drawGraphFragments() {
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;

  for (let i = 0; i < 7; i++) {
    let x = Math.random() * w;
    let y = Math.random() * h;
    let size = 40 + Math.random() * 100;

    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size);
    ctx.lineTo(x, y + size);
    ctx.stroke();

    ctx.beginPath();

    for (let t = -size; t < size; t += 8) {
      let px = x + t;
      let py = y + Math.sin(t * 0.08) * 18;

      if (t === -size) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }

    ctx.stroke();
  }
}

function animate() {
  getAudio();
  drawBackground();
  drawGraphFragments();

  for (let i = 0; i < pieces.length; i++) {
    pieces[i].update();
    pieces[i].draw();
  }

  requestAnimationFrame(animate);
}

startButton.addEventListener("click", function () {
  enterScreen.classList.add("hidden");

  if (!audioContext) {
    setupAudio();
  }
});

window.addEventListener("pointermove", function (e) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
});

window.addEventListener("pointerleave", function () {
  mouse.active = false;
});

window.addEventListener("resize", function () {
  resize();
  setupPieces();
});

resize();
setupPieces();
animate();