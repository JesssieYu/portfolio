const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const startButton = document.getElementById("startButton");
const enterScreen = document.getElementById("enterScreen");

let w, h, dpr;
let audio, audioContext, analyser, dataArray;
let audioLevel = 0;
let time = 0;

const mouse = { x: 0, y: 0, active: false };
const particles = [];

function resize() {
  dpr = window.devicePixelRatio || 1;
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

class Particle {
  constructor() {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.speed = 0.5 + Math.random();
    this.size = 1 + Math.random() * 3;
  }

  update() {
    this.x += this.speed;
    this.y += Math.sin(this.x * 0.01 + time) * 0.4;

    if (mouse.active) {
      this.y += (mouse.y - this.y) * 0.002;
    }

    if (this.x > w + 20) {
      this.x = -20;
      this.y = Math.random() * h;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(235,245,255,0.55)";
    ctx.fill();
  }
}

function setupParticles() {
  particles.length = 0;
  for (let i = 0; i < 90; i++) {
    particles.push(new Particle());
  }
}

function setupAudio() {
  audio = new Audio("audio/flow.mp3");
  audio.loop = true;
  audio.volume = 0.35;

  audioContext = new AudioContext();
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;

  const source = audioContext.createMediaElementSource(audio);
  source.connect(analyser);
  analyser.connect(audioContext.destination);

  dataArray = new Uint8Array(analyser.frequencyBinCount);
  audio.play();
}

function getAudio() {
  if (!analyser) return;
  analyser.getByteFrequencyData(dataArray);

  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    sum += dataArray[i];
  }

  audioLevel = sum / dataArray.length;
}

function drawWave(offset, alpha) {
  ctx.beginPath();

  for (let x = 0; x <= w; x += 8) {
    const center = h / 2 + offset;
    const waveHeight = 40 + audioLevel * 0.35;
    const mouseShift = mouse.active ? (mouse.y - h / 2) * 0.15 : 0;
    const y = center + mouseShift + Math.sin(x * 0.01 + time) * waveHeight;

    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.strokeStyle = `rgba(210,230,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawFormula() {
  ctx.save();
  ctx.font = "22px Georgia";
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillText("y = sin(x)", 42, 58);
  ctx.restore();
}

function animate() {
  getAudio();
  time += 0.012 + audioLevel * 0.0002;

  ctx.fillStyle = "rgba(5,11,20,0.18)";
  ctx.fillRect(0, 0, w, h);

  drawWave(-80, 0.18);
  drawWave(0, 0.38);
  drawWave(80, 0.18);

  for (let particle of particles) {
    particle.update();
    particle.draw();
  }

  drawFormula();

  requestAnimationFrame(animate);
}

startButton.addEventListener("click", () => {
  enterScreen.classList.add("hidden");
  setupAudio();
});

window.addEventListener("pointermove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
});

window.addEventListener("pointerleave", () => {
  mouse.active = false;
});

window.addEventListener("resize", () => {
  resize();
  setupParticles();
});

resize();
setupParticles();
animate();