const CSS_WIDTH = 600;
const CSS_HEIGHT = 400;

function setupHiDPICanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const ctx = canvas.getContext("2d");

  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  return { ctx, dpr };
}

const canvas1 = document.getElementById("c1");
const canvas2 = document.getElementById("c2");

let { ctx: ctx1 } = setupHiDPICanvas(canvas1, CSS_WIDTH, CSS_HEIGHT);
let { ctx: ctx2 } = setupHiDPICanvas(canvas2, CSS_WIDTH, CSS_HEIGHT);

// Video
const video = document.createElement("video");
video.src = "ocean.mp4";
video.autoplay = true;
video.loop = true;
video.muted = true;
video.playsInline = true;
video.preload = "auto";
const offCanvas = document.createElement("canvas");
offCanvas.width = CSS_WIDTH;
offCanvas.height = CSS_HEIGHT;
const offCtx = offCanvas.getContext("2d");

let elapsed = 0;
let lastTime = 0;

// Canvas 1
const shimmerParticles = [];
const PARTICLE_COUNT = 70;

for (let i = 0; i < PARTICLE_COUNT; i++) {
  shimmerParticles.push(makeParticle());
}

function makeParticle() {
  return {
    x: Math.random() * CSS_WIDTH,
    y: CSS_HEIGHT * 0.18 + Math.random() * CSS_HEIGHT * 0.68,
    r: 1 + Math.random() * 3.8,
    speedX: 8 + Math.random() * 22,
    drift: 6 + Math.random() * 20,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.2 + Math.random() * 0.45
  };
}

function updateParticles(dt) {
  for (const p of shimmerParticles) {
    p.x += p.speedX * dt;
    p.phase += 0.9 * dt;
    p.y += Math.sin(p.phase) * p.drift * dt * 0.25;
    if (p.x - p.r > CSS_WIDTH + 10) {
      p.x = -12;
      p.y = CSS_HEIGHT * 0.18 + Math.random() * CSS_HEIGHT * 0.68;
      p.r = 1 + Math.random() * 3.8;
      p.speedX = 8 + Math.random() * 22;
      p.drift = 6 + Math.random() * 20;
      p.phase = Math.random() * Math.PI * 2;
      p.alpha = 0.2 + Math.random() * 0.45;
    }
  }
}

function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, CSS_HEIGHT);
  grad.addColorStop(0, "rgb(175, 220, 255)");
  grad.addColorStop(0.42, "rgb(110, 190, 245)");
  grad.addColorStop(0.72, "rgb(80, 170, 230)");
  grad.addColorStop(1, "rgb(55, 145, 210)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CSS_WIDTH, CSS_HEIGHT);
}

function drawSunGlow(ctx, time) {
  ctx.save();
  const x = CSS_WIDTH * 0.82;
  const y = CSS_HEIGHT * 0.14;
  const pulse = Math.sin(time * 0.9) * 4;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 70 + pulse);
  glow.addColorStop(0, "rgba(255,255,255,0.95)");
  glow.addColorStop(0.18, "rgba(255,245,205,0.65)");
  glow.addColorStop(0.45, "rgba(255,240,180,0.18)");
  glow.addColorStop(1, "rgba(255,240,180,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 78 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 245, 215, 0.95)";
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaterLight(ctx) {
  ctx.save();
  const glow = ctx.createLinearGradient(0, CSS_HEIGHT * 0.36, 0, CSS_HEIGHT);
  glow.addColorStop(0, "rgba(255,255,255,0.02)");
  glow.addColorStop(0.55, "rgba(255,255,255,0.09)");
  glow.addColorStop(1, "rgba(255,255,255,0.16)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, CSS_HEIGHT * 0.35, CSS_WIDTH, CSS_HEIGHT * 0.65);
  ctx.restore();
}

function drawWaveLayer(ctx, options) {
  const {
    yBase,
    amplitude,
    wavelength,
    speed,
    thickness,
    color,
    time,
    offset
  } = options;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  for (let x = 0; x <= CSS_WIDTH; x += 5) {
    const y =
      yBase +
      Math.sin((x / wavelength) + time * speed + offset) * amplitude +
      Math.sin((x / (wavelength * 0.58)) + time * speed * 0.6 + offset * 0.75) * amplitude * 0.35;
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawReflectionBand(ctx, time) {
  ctx.save();
  ctx.translate(CSS_WIDTH * 0.52, CSS_HEIGHT * 0.58);
  ctx.rotate(-0.05 + Math.sin(time * 0.8) * 0.018);
  const band = ctx.createLinearGradient(-140, 0, 140, 0);
  band.addColorStop(0, "rgba(255,255,255,0)");
  band.addColorStop(0.5, "rgba(255,255,255,0.18)");
  band.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = band;
  ctx.fillRect(-140, -3, 280, 6);
  ctx.restore();
}

function drawParticles(ctx, time) {
  ctx.save();
  for (const p of shimmerParticles) {
    const pulse = 0.72 + 0.35 * Math.sin(time * 2.3 + p.phase);
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * pulse})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCanvas1(time) {
  drawBackground(ctx1);
  drawSunGlow(ctx1, time);
  drawWaterLight(ctx1);
  drawWaveLayer(ctx1, {
    yBase: 190,
    amplitude: 8,
    wavelength: 95,
    speed: 1.15,
    thickness: 2,
    color: "rgba(255, 255, 255, 0.60)",
    time,
    offset: 0
  });

  drawWaveLayer(ctx1, {
    yBase: 225,
    amplitude: 12,
    wavelength: 120,
    speed: 0.9,
    thickness: 2.3,
    color: "rgba(230, 247, 255, 0.52)",
    time,
    offset: 1.4
  });

  drawWaveLayer(ctx1, {
    yBase: 270,
    amplitude: 16,
    wavelength: 155,
    speed: 0.7,
    thickness: 2.8,
    color: "rgba(215, 240, 255, 0.42)",
    time,
    offset: 2.8
  });

  drawWaveLayer(ctx1, {
    yBase: 320,
    amplitude: 20,
    wavelength: 205,
    speed: 0.48,
    thickness: 3.2,
    color: "rgba(195, 230, 255, 0.34)",
    time,
    offset: 4.1
  });

  drawReflectionBand(ctx1, time);
  drawParticles(ctx1, time);
}

// Canvas 2
function processVideoFrame() {
  ctx2.clearRect(0, 0, CSS_WIDTH, CSS_HEIGHT);
  if (video.readyState < 2) {
    drawVideoWaitingState();
    return;
  }
  offCtx.drawImage(video, 0, 0, CSS_WIDTH, CSS_HEIGHT);
  const imageData = offCtx.getImageData(0, 0, CSS_WIDTH, CSS_HEIGHT);
  const data = imageData.data;
  const bgGrad = ctx2.createLinearGradient(0, 0, 0, CSS_HEIGHT);
  bgGrad.addColorStop(0, "rgb(190, 225, 255)");
  bgGrad.addColorStop(0.45, "rgb(120, 195, 245)");
  bgGrad.addColorStop(1, "rgb(75, 165, 225)");
  ctx2.fillStyle = bgGrad;
  ctx2.fillRect(0, 0, CSS_WIDTH, CSS_HEIGHT);
  const step = 8;
  for (let y = 0; y < CSS_HEIGHT; y += step) {
    for (let x = 0; x < CSS_WIDTH; x += step) {
      const index = (y * CSS_WIDTH + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const a = data[index + 3];
      if (a === 0) continue;
      const brightness = (r + g + b) / 3;
      if (brightness < 80) continue;
      const radius = map(brightness, 80, 255, 1.0, 6.0);
      const lightR = Math.min(255, r * 1.1 + 20);
      const lightG = Math.min(255, g * 1.15 + 30);
      const lightB = Math.min(255, b * 1.2 + 40);
      const alpha = map(brightness, 80, 255, 0.30, 1.0);
      ctx2.fillStyle = `rgba(${lightR.toFixed(0)}, ${lightG.toFixed(0)}, ${lightB.toFixed(0)}, ${alpha.toFixed(2)})`;
      ctx2.beginPath();
      ctx2.arc(x, y, radius, 0, Math.PI * 2);
      ctx2.fill();
    }
  }
  const overlay = ctx2.createLinearGradient(0, 0, 0, CSS_HEIGHT);
  overlay.addColorStop(0, "rgba(255,255,255,0.10)");
  overlay.addColorStop(0.4, "rgba(255,255,255,0.03)");
  overlay.addColorStop(1, "rgba(255,255,255,0.02)");
  ctx2.fillStyle = overlay;
  ctx2.fillRect(0, 0, CSS_WIDTH, CSS_HEIGHT);
}

function drawVideoWaitingState() {
  const grad = ctx2.createLinearGradient(0, 0, 0, CSS_HEIGHT);
  grad.addColorStop(0, "rgb(190, 225, 255)");
  grad.addColorStop(1, "rgb(90, 170, 225)");
  ctx2.fillStyle = grad;
  ctx2.fillRect(0, 0, CSS_WIDTH, CSS_HEIGHT);
  ctx2.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx2.font = "18px Arial";
  ctx2.textAlign = "center";
  ctx2.fillText("Loading ocean video...", CSS_WIDTH / 2, CSS_HEIGHT / 2);
}

function map(value, inMin, inMax, outMin, outMax) {
  const clamped = Math.min(Math.max(value, inMin), inMax);
  return outMin + ((clamped - inMin) / (inMax - inMin)) * (outMax - outMin);
}


function animate(timestamp) {
  if (!lastTime) lastTime = timestamp;
  let dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  if (dt > 0.05) dt = 0.05;
  elapsed += dt;
  updateParticles(dt);
  drawCanvas1(elapsed);
  processVideoFrame();
  requestAnimationFrame(animate);
}

function handleResize() {
  ({ ctx: ctx1 } = setupHiDPICanvas(canvas1, CSS_WIDTH, CSS_HEIGHT));
  ({ ctx: ctx2 } = setupHiDPICanvas(canvas2, CSS_WIDTH, CSS_HEIGHT));
}

window.addEventListener("resize", handleResize);

video.addEventListener("loadeddata", () => {
  video.play().catch(() => {
  });
});

requestAnimationFrame(animate);