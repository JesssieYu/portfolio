const stage = document.getElementById("stage");
const notification = document.getElementById("notification");
const startButton = document.getElementById("startButton");

const glow = document.querySelector(".overlay--glow");
const bubbles = document.querySelector(".overlay--bubbles");
const pulse = document.querySelector(".audio-pulse");
const bgVideo = document.getElementById("bgVideo");

function sizeStage() {
  stage.style.width = `${window.innerWidth}px`;
  stage.style.height = `${window.innerHeight}px`;
}
sizeStage();
window.addEventListener("resize", sizeStage);

/* pointer interaction */
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;

window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
});

const audioContext = new AudioContext();
const analyser = new AnalyserNode(audioContext, {
  fftSize: 1024,
  smoothingTimeConstant: 0.82
});

const dataArray = new Uint8Array(analyser.frequencyBinCount);
let sourceNode = null;
let audioStarted = false;

async function loadAudioBuffer(path) {
  const response = await fetch(path);
  const arrayBuffer = await response.arrayBuffer();
  return await audioContext.decodeAudioData(arrayBuffer);
}

function averageRange(array, start, end) {
  let total = 0;
  for (let i = start; i < end; i++) {
    total += array[i];
  }
  return total / (end - start);
}

function animateAudio() {
  analyser.getByteFrequencyData(dataArray);

  /* split spectrum */
  const low = averageRange(dataArray, 0, 18);
  const mid = averageRange(dataArray, 18, 80);
  const high = averageRange(dataArray, 80, 160);

  const lowNorm = low / 255;
  const midNorm = mid / 255;
  const highNorm = high / 255;

  const offsetX = (pointerX / window.innerWidth - 0.5) * 40;
  const offsetY = (pointerY / window.innerHeight - 0.5) * 28;

  /* pulse reacts */
  const pulseScale = 1 + lowNorm * 0.7 + midNorm * 0.28;
  const pulseOpacity = 0.24 + midNorm * 0.48;
  const pulseBlur = 8 + highNorm * 24;

  pulse.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${pulseScale})`;
  pulse.style.opacity = pulseOpacity.toFixed(3);
  pulse.style.filter = `blur(${pulseBlur}px)`;

  /* glow reacts */
  const glowScale = 1 + lowNorm * 0.14;
  const glowOpacity = 0.48 + midNorm * 0.42;
  const glowBlur = 6 + highNorm * 14;

  glow.style.transform = `scale(${glowScale})`;
  glow.style.opacity = glowOpacity.toFixed(3);
  glow.style.filter = `blur(${glowBlur}px)`;

  /* bubbles drift upward and scale with the music */
  const bubbleLift = -10 - highNorm * 34 - midNorm * 14;
  const bubbleScale = 1 + highNorm * 0.18 + midNorm * 0.08;
  const bubbleOpacity = 0.4 + highNorm * 0.42;

  bubbles.style.transform = `translateY(${bubbleLift}px) scale(${bubbleScale})`;
  bubbles.style.opacity = bubbleOpacity.toFixed(3);

  /* color shift */
  const hue = -12 + highNorm * 40;
  const saturate = 1 + midNorm * 0.65;
  const brightness = 0.92 + lowNorm * 0.16;

  stage.style.filter = `hue-rotate(${hue}deg) saturate(${saturate}) brightness(${brightness})`;

  requestAnimationFrame(animateAudio);
}

async function startExperience() {
  if (audioStarted) return;
  audioStarted = true;

  notification.style.display = "none";

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const buffer = await loadAudioBuffer("audio/pool.mp3");

  sourceNode = audioContext.createBufferSource();
  sourceNode.buffer = buffer;
  sourceNode.loop = true;

  sourceNode.connect(analyser);
  analyser.connect(audioContext.destination);

  sourceNode.start(0);

  if (bgVideo) {
    bgVideo.play().catch(() => {});
  }

  animateAudio();
}

startButton.addEventListener("pointerdown", startExperience);