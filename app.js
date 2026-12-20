/**
 * Minimal Obsidian Dark Interactive Cursor Engine
 * - Smooth cursor-following Gemini color aura (#4285F4 -> #9B72CB -> #D96570 -> #38BDF8)
 * - Per-card & per-pill iridescent Gemini border highlight and inner sheen (--mx, --my, --spot-o)
 * - Zero tilt, zero sparkles, zero canvas animations
 */
(function () {
  "use strict";

  const auraCore = document.getElementById("gemini-aura-core");
  const spotlightNodes = Array.from(document.querySelectorAll("[data-spotlight]"));

  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.30;
  let currentX = targetX;
  let currentY = targetY;
  let hasPointerMoved = false;

  function animateAura() {
    currentX += (targetX - currentX) * 0.11;
    currentY += (targetY - currentY) * 0.11;

    if (auraCore) {
      auraCore.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
    }

    requestAnimationFrame(animateAura);
  }
  requestAnimationFrame(animateAura);

  function updateSpotlights(clientX, clientY) {
    for (let i = 0; i < spotlightNodes.length; i++) {
      const el = spotlightNodes[i];
      const rect = el.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;

      const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
      const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      const maxReach = el.classList.contains("glass-card") ? 160 : 90;
      const intensity = dist === 0 ? 1 : Math.max(0, 1 - dist / maxReach);

      el.style.setProperty("--mx", `${localX.toFixed(1)}px`);
      el.style.setProperty("--my", `${localY.toFixed(1)}px`);
      el.style.setProperty("--spot-o", intensity.toFixed(3));
    }
  }

  window.addEventListener(
    "pointermove",
    function (e) {
      hasPointerMoved = true;
      targetX = e.clientX;
      targetY = e.clientY;
      updateSpotlights(e.clientX, e.clientY);
    },
    { passive: true }
  );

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
})();
