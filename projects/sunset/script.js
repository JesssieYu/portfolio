const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const image = new Image();
image.src = "sunset.jpg";

let width = 0;
let height = 0;
let pxScale = 1;
let palette = [];
let clouds = [];
let particles = [];
let moon = null;
let sceneData = null;
let lastTime = 0;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(random(min, max + 1));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rgbaFromHex(hex, alpha = 1) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ---------- canvas ----------
function setupCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  pxScale = window.devicePixelRatio || 1;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = Math.floor(width * pxScale);
  canvas.height = Math.floor(height * pxScale);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(pxScale, pxScale);
}

// ---------- palette ----------
function extractPalette(img, sampleCount = 1800) {
  const offCanvas = document.createElement("canvas");
  const offCtx = offCanvas.getContext("2d");
  const maxSide = 220;
  const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
  offCanvas.width = Math.floor(img.width * scale);
  offCanvas.height = Math.floor(img.height * scale);
  offCtx.drawImage(img, 0, 0, offCanvas.width, offCanvas.height);
  const { data } = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
  const colors = [];

  for (let i = 0; i < sampleCount; i++) {
    const pixelIndex = randomInt(0, offCanvas.width * offCanvas.height - 1) * 4;
    const r = data[pixelIndex];
    const g = data[pixelIndex + 1];
    const b = data[pixelIndex + 2];
    const a = data[pixelIndex + 3];

    if (a < 200) continue;
    const brightness = (r + g + b) / 3;
    if (brightness < 25) continue;
    colors.push({ r, g, b });
  }

  const buckets = new Map();
  colors.forEach(({ r, g, b }) => {
    const qr = Math.round(r / 24) * 24;
    const qg = Math.round(g / 24) * 24;
    const qb = Math.round(b / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  });

  const sorted = [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([key]) => {
      const [r, g, b] = key.split(",").map(Number);
      return (
        "#" +
        [r, g, b]
          .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
          .join("")
      );
    });

  return sorted.length
    ? sorted
    : ["#8a92a5", "#b6a7b2", "#e79c9c", "#f28c7e", "#ff7a4e", "#f04a2a"];
}

function buildSceneData() {
  const topColor = pick(palette);
  const midColor = pick(palette);
  const bottomColor = pick(palette);
  const glowX = random(width * 0.42, width * 0.6);
  const glowY = random(height * 0.72, height * 0.88);
  const glowRadius = random(width * 0.12, width * 0.22);
  const silhouetteBaseY = height * random(0.78, 0.84);
  const houseBlocks = [];

  let x = 0;
  while (x < width) {
    const w = random(45, 120);
    const h = random(25, 95);
    const roofH = random(8, 22);
    houseBlocks.push({ x, w, h, roofH });
    x += w - random(10, 20);
  }
  const treeBaseY = height * random(0.74, 0.84);
  const trees = [];
  const treeCount = randomInt(6, 11);

  for (let i = 0; i < treeCount; i++) {
    trees.push({
      x: random(0, width),
      trunkH: random(80, 180),
      lean: random(-18, 18)
    });
  }

  const roadTopY = height * random(0.72, 0.8);

  return {
    topColor,
    midColor,
    bottomColor,
    glowX,
    glowY,
    glowRadius,
    silhouetteBaseY,
    houseBlocks,
    treeBaseY,
    trees,
    roadTopY
  };
}

function drawBackgroundGradient() {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, rgbaFromHex(sceneData.topColor, 1));
  gradient.addColorStop(0.45, rgbaFromHex(sceneData.midColor, 1));
  gradient.addColorStop(1, rgbaFromHex(sceneData.bottomColor, 1));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawSunGlow() {
  const gradient = ctx.createRadialGradient(
    sceneData.glowX,
    sceneData.glowY,
    0,
    sceneData.glowX,
    sceneData.glowY,
    sceneData.glowRadius
  );
  gradient.addColorStop(0, "rgba(255, 210, 140, 0.55)");
  gradient.addColorStop(0.35, "rgba(255, 120, 70, 0.28)");
  gradient.addColorStop(1, "rgba(255, 120, 70, 0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(sceneData.glowX, sceneData.glowY, sceneData.glowRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSilhouette() {
  const baseY = sceneData.silhouetteBaseY;

  ctx.save();
  ctx.fillStyle = "rgba(15,15,20,0.95)";

  for (const block of sceneData.houseBlocks) {
    ctx.beginPath();
    ctx.rect(block.x, baseY - block.h, block.w, block.h);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(block.x, baseY - block.h);
    ctx.lineTo(block.x + block.w * 0.5, baseY - block.h - block.roofH);
    ctx.lineTo(block.x + block.w, baseY - block.h);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillRect(0, baseY, width, height - baseY);
  ctx.restore();
}

function drawTree(x, baseY, trunkH, lean = 0) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.strokeStyle = "rgba(10,10,15,0.95)";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(lean, -trunkH);
  ctx.lineWidth = 4;
  ctx.stroke();

  const topX = lean;
  const topY = -trunkH;

  ctx.beginPath();
  ctx.moveTo(topX, topY + trunkH * 0.15);
  ctx.lineTo(topX - trunkH * 0.18, topY - trunkH * 0.1);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(topX, topY + trunkH * 0.18);
  ctx.lineTo(topX + trunkH * 0.2, topY - trunkH * 0.05);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(topX, topY + trunkH * 0.08);
  ctx.lineTo(topX, topY - trunkH * 0.18);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawTrees() {
  for (const tree of sceneData.trees) {
    drawTree(tree.x, sceneData.treeBaseY, tree.trunkH, tree.lean);
  }
}

function drawForegroundRoad() {
  const roadTopY = sceneData.roadTopY;
  ctx.save();
  ctx.fillStyle = "rgba(30,30,36,0.92)";
  ctx.beginPath();
  ctx.moveTo(width * 0.37, roadTopY);
  ctx.lineTo(width * 0.63, roadTopY);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(230,230,220,0.28)";
  ctx.lineWidth = 2;

  for (let i = 0; i < 5; i++) {
    const y1 = roadTopY + i * ((height - roadTopY) / 5) + 25;
    const y2 = y1 + 18;
    const x1 = width * 0.5 - (5 - i) * 5;
    const x2 = width * 0.5 + (5 - i) * 5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

// ---------- classes ----------
class Moon {
  constructor() {
    this.x = random(width * 0.08, width * 0.18);
    this.y = random(height * 0.08, height * 0.18);
    this.r = random(8, 14);
    this.vx = random(2, 6);
    this.phaseOffset = random(0, Math.PI * 2);
  }

  update(dt, time) {
    this.x += this.vx * dt;
    if (this.x > width + this.r * 2) {
      this.x = -this.r * 2;
    }

    this.y += Math.sin(time * 0.0004 + this.phaseOffset) * 0.03;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = "rgba(255,255,240,0.95)";
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(20,20,30,0.9)";
    ctx.beginPath();
    ctx.arc(this.r * 0.45, -this.r * 0.1, this.r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class Cloud {
  constructor() {
    this.x = random(-80, width + 80);
    this.y = random(height * 0.12, height * 0.75);
    this.scale = random(0.7, 2.6);
    this.color = pick(palette);
    this.alpha = random(0.12, 0.35);
    this.speed = random(6, 22);
  }

  update(dt) {
    this.x += this.speed * dt;
    if (this.x > width + 140) {
      this.x = -140;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, this.scale);
    ctx.fillStyle = rgbaFromHex(this.color, this.alpha);
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.bezierCurveTo(-90, -35, -45, -60, -15, -42);
    ctx.bezierCurveTo(0, -78, 70, -75, 78, -20);
    ctx.bezierCurveTo(120, -10, 115, 40, 65, 45);
    ctx.bezierCurveTo(45, 68, -8, 70, -25, 42);
    ctx.bezierCurveTo(-75, 55, -112, 25, -92, -10);
    ctx.bezierCurveTo(-105, -18, -95, -28, -70, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

class Particle {
  constructor() {
    this.reset(true);
  }

  reset(initial = false) {
    this.x = random(0, width);
    this.y = initial ? random(0, height * 0.82) : height + random(10, 80);
    this.r = random(2, 20);
    this.color = pick(palette);
    this.alpha = random(0.05, 0.22);
    this.speedY = random(8, 30);
    this.speedX = random(-6, 6);
    this.phase = random(0, Math.PI * 2);
  }

  update(dt, time) {
    this.y -= this.speedY * dt;
    this.x += this.speedX * dt + Math.sin(time * 0.001 + this.phase) * 0.08;
    if (this.y < -30 || this.x < -50 || this.x > width + 50) {
      this.reset(false);
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = rgbaFromHex(this.color, this.alpha);
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}


function createObjects() {
  clouds = [];
  particles = [];

  const cloudCount = randomInt(18, 30);
  const particleCount = randomInt(160, 260);

  for (let i = 0; i < cloudCount; i++) {
    clouds.push(new Cloud());
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  moon = new Moon();
}

// ---------- render ----------
function drawFrame(time) {
  ctx.clearRect(0, 0, width, height);

  drawBackgroundGradient();
  drawSunGlow();

  for (const cloud of clouds) {
    cloud.draw(ctx);
  }

  for (const particle of particles) {
    particle.draw(ctx);
  }

  moon.draw(ctx);
  drawSilhouette();
  drawTrees();
  drawForegroundRoad();
}

function update(dt, time) {
  for (const cloud of clouds) {
    cloud.update(dt);
  }

  for (const particle of particles) {
    particle.update(dt, time);
  }

  moon.update(dt, time);
}

function animate(time) {
  if (!lastTime) lastTime = time;
  const dt = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;
  update(dt, time);
  drawFrame(time);
  requestAnimationFrame(animate);
}

// ---------- init ----------
function rebuildScene() {
  setupCanvas();
  sceneData = buildSceneData();
  createObjects();
}

function init() {
  palette = extractPalette(image);
  rebuildScene();
  requestAnimationFrame(animate);
}

image.addEventListener("load", init);

window.addEventListener("resize", () => {
  if (!image.complete) return;
  rebuildScene();
});