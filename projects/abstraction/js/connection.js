const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const startButton = document.getElementById("startButton");
const enterScreen = document.getElementById("enterScreen");

let w, h, dpr;
let audio, audioContext, analyser, dataArray;
let audioLevel = 0;

const mouse = { x: 0, y: 0, active: false };
const nodes = [];

function resize() {
  dpr = window.devicePixelRatio || 1;
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

class Node {
  constructor() {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.vx = (Math.random() - 0.5) * 1.2;
    this.vy = (Math.random() - 0.5) * 1.2;
    this.size = 2 + Math.random() * 3;
  }

  update() {
    if (mouse.active) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 220) {
        this.vx += dx / dist * 0.04;
        this.vy += dy / dist * 0.04;
      }
    }

    this.x += this.vx;
    this.y += this.vy;

    this.vx *= 0.98;
    this.vy *= 0.98;

    if (this.x < 0 || this.x > w) this.vx *= -1;
    if (this.y < 0 || this.y > h) this.vy *= -1;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size + audioLevel * 0.015, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(235,240,255,0.85)";
    ctx.fill();
  }
}

function setupNodes() {
  nodes.length = 0;
  for (let i = 0; i < 70; i++) {
    nodes.push(new Node());
  }
}

function setupAudio() {
  audio = new Audio("audio/connection.mp3");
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

function drawConnections() {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const connectDistance = 120 + audioLevel * 0.6;

      if (dist < connectDistance) {
        ctx.strokeStyle = `rgba(170,200,255,${1 - dist / connectDistance})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }
}

function drawFaintEquation() {
  ctx.save();
  ctx.font = "20px Georgia";
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillText("y = mx + b", 40, h - 50);
  ctx.fillText("pattern = connection", w - 260, 60);
  ctx.fillText("triangle", 120, 140);
  ctx.fillText("quadrilateral", w - 300, h - 120);
  ctx.fillText("polygon", w / 2, h / 2);
  ctx.fillText("network", 200, h - 200);
  ctx.restore();
}

function animate() {
  getAudio();

  ctx.fillStyle = "rgba(7,10,24,0.22)";
  ctx.fillRect(0, 0, w, h);

  drawConnections();

  for (let node of nodes) {
    node.update();
    node.draw();
  }

  drawFaintEquation();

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
  setupNodes();
});

resize();
setupNodes();
animate();