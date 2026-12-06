(() => {
  const sky = document.getElementById("sky");
  const sun = document.getElementById("sun");
  const scrollBar = document.getElementById("scrollBar");

  if (!sky || !sun) return;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const orbit = sun.closest(".orbit");
  function applyState(t, h) {
    sky.style.setProperty("--t", t.toFixed(4));
    sky.style.setProperty("--h", h.toFixed(4));
    const angle = t * 360;
    sun.style.transform = `translate(-50%, -50%) scale(${(0.9 + 0.2 * h).toFixed(3)})`;
    if (orbit) orbit.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`;
  }

  // Pointer Interaction
  function setupPointer() {
    applyState(0.55, 0.6);
    function onPointerMove(e) {
      const rect = sky.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const t = clamp01(x);
      const h = clamp01(1 - y);
      applyState(t, h);
    }
    sky.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", () => applyState(0.55, 0.6));
  }

  // Scroll Interaction
  function setupScroll(){
    const moon = document.getElementById("moon");
    function updateFromScroll(){
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      sky.style.setProperty("--t", progress);
      const sunY = 80 - progress * 120;
      sun.style.transform = `translate(-50%, ${sunY}vh)`;
      if (moon) {
        const moonY = -40 + progress * 120;
        moon.style.transform = `translate(-50%, ${moonY}vh)`;
      }
      if (scrollBar) scrollBar.style.height = `${(progress * 100).toFixed(1)}%`;
    }
    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);
  }

  const isPointerPage = document.body.classList.contains("page--pointer");
  const isScrollPage = document.body.classList.contains("page--scroll");

  if (isPointerPage) setupPointer();
  if (isScrollPage) setupScroll();
})();