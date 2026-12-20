/**
 * Interactive Nocturnal Glassmorphism Engine
 * - Layer 1: Global smooth-lerping Gemini Aura (pointermove on window)
 * - Layer 2: Throttled live 4-point Gemini sparkle trail (✦) everywhere
 * - Layer 3: Per-card & per-pill specular Gemini border spotlight (--mx, --my, --spot-o)
 * - Ambient: Subtle animated night highway rain streaks over the dark Honda backdrop
 */
(function () {
  "use strict";

  const GEMINI_COLORS = ["#4285F4", "#9B72CB", "#D96570", "#38BDF8", "#FFFFFF"];
  const SPARKLE_PATH =
    "M12 0 C12 7 17 12 24 12 C17 12 12 17 12 24 C12 17 7 12 0 12 C7 12 12 7 12 0 Z";

  const auraCore = document.getElementById("gemini-aura-core");
  const sparkleLayer = document.getElementById("sparkle-layer");
  const spotlightNodes = Array.from(document.querySelectorAll("[data-spotlight]"));

  /* ── Pointer State (shared across all 3 layers) ── */
  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.34;
  let currentX = targetX;
  let currentY = targetY;
  let hasPointerMoved = false;
  let lastSparkleTime = 0;

  /* ── Layer 1: Smooth-lerping Global Gemini Aura ── */
  function animateAura() {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;

    if (auraCore) {
      auraCore.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
    }

    requestAnimationFrame(animateAura);
  }
  requestAnimationFrame(animateAura);

  /* ── Layer 2: Spawn crisp 4-point Gemini sparkle particle (✦) ── */
  function spawnSparkle(x, y, forceBurst) {
    if (!sparkleLayer) return;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    const path = document.createElementNS(svgNS, "path");

    const color = GEMINI_COLORS[Math.floor(Math.random() * GEMINI_COLORS.length)];
    const size = forceBurst ? 11 + Math.random() * 11 : 10 + Math.random() * 9;
    const jitterX = (Math.random() - 0.5) * (forceBurst ? 26 : 18);
    const jitterY = (Math.random() - 0.5) * (forceBurst ? 26 : 18);
    const driftX = (Math.random() - 0.5) * 18;
    const driftY = -8 - Math.random() * 18;

    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "gemini-sparkle");
    svg.style.left = `${(x + jitterX).toFixed(1)}px`;
    svg.style.top = `${(y + jitterY).toFixed(1)}px`;
    svg.style.setProperty("--s-size", `${size.toFixed(1)}px`);
    svg.style.setProperty("--s-glow", color);
    svg.style.setProperty("--dx", `${driftX.toFixed(1)}px`);
    svg.style.setProperty("--dy", `${driftY.toFixed(1)}px`);

    path.setAttribute("d", SPARKLE_PATH);
    path.setAttribute("fill", color);
    svg.appendChild(path);

    sparkleLayer.appendChild(svg);

    window.setTimeout(function () {
      svg.remove();
    }, 680);
  }

  /* ── Layer 3: Explicit Per-Card / Per-Pill Specular Spotlight ── */
  function updateSpotlights(clientX, clientY) {
    for (let i = 0; i < spotlightNodes.length; i++) {
      const el = spotlightNodes[i];
      const rect = el.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;

      // Distance from pointer to nearest point on the element box
      const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
      const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      const maxReach = el.classList.contains("glass-card") ? 170 : 95;
      const intensity = dist === 0 ? 1 : Math.max(0, 1 - dist / maxReach);

      el.style.setProperty("--mx", `${localX.toFixed(1)}px`);
      el.style.setProperty("--my", `${localY.toFixed(1)}px`);
      el.style.setProperty("--spot-o", intensity.toFixed(3));
    }
  }

  /* Also bind directly to every .glass-card for explicit per-card responsiveness */
  spotlightNodes.forEach(function (el) {
    el.addEventListener(
      "pointermove",
      function (e) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
        el.style.setProperty("--spot-o", "1");
      },
      { passive: true }
    );
  });

  /* Global pointer listener (works over empty background space AND every card) */
  function handlePointerMove(e) {
    hasPointerMoved = true;
    targetX = e.clientX;
    targetY = e.clientY;

    updateSpotlights(e.clientX, e.clientY);

    const now = performance.now();
    if (now - lastSparkleTime >= 58) {
      lastSparkleTime = now;
      spawnSparkle(e.clientX, e.clientY, false);
    }
  }

  window.addEventListener("pointermove", handlePointerMove, { passive: true });

  window.addEventListener(
    "pointerdown",
    function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      updateSpotlights(e.clientX, e.clientY);
      for (let i = 0; i < 3; i++) {
        spawnSparkle(e.clientX, e.clientY, true);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    function () {
      if (hasPointerMoved) {
        updateSpotlights(targetX, targetY);
      }
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", function () {
    for (let i = 0; i < spotlightNodes.length; i++) {
      spotlightNodes[i].style.setProperty("--spot-o", "0");
    }
  });

  /* ── Subtle Procedural Night Highway Rain Canvas ── */
  const canvas = document.getElementById("rain-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let drops = [];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(42, Math.min(86, Math.floor(width / 18)));
      drops = Array.from({ length: targetCount }, function () {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          len: 16 + Math.random() * 28,
          speed: 9 + Math.random() * 10,
          alpha: 0.06 + Math.random() * 0.14,
          tint: Math.random() > 0.88 ? "217, 101, 112" : "210, 228, 255",
        };
      });
    }

    function drawRain() {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.strokeStyle = `rgba(${d.tint}, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.14, d.y + d.len);
        ctx.stroke();

        d.x -= d.speed * 0.14;
        d.y += d.speed;

        if (d.y > height + 40 || d.x < -40) {
          d.x = Math.random() * (width + 120);
          d.y = -20 - Math.random() * 120;
        }
      }

      if (!reducedMotion) {
        requestAnimationFrame(drawRain);
      }
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    drawRain();
  }
})();
