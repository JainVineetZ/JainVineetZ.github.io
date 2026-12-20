/**
 * Ultra-Translucent Dark Glass Interactive Engine
 * - Layer 0 parallax: abstract ambient light pools drift opposite cursor (~14px)
 * - Layer 0 -> 1 aura: smooth-lerping Gemini color aura refracting through glass
 * - Layer 1 spotlight: crisp per-card/pill --mx, --my, --spot-o border highlight & sheen
 * - Hero role cycler: smooth fade/slide transition across 3 headlines
 */
(function () {
  "use strict";

  const ambientLayer = document.getElementById("ambient-layer");
  const auraCore = document.getElementById("gemini-aura-core");
  const spotlightNodes = Array.from(document.querySelectorAll("[data-spotlight]"));
  const roleItems = Array.from(document.querySelectorAll(".role-item"));

  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.32;
  let currentX = targetX;
  let currentY = targetY;
  let hasPointerMoved = false;

  function animateMotion() {
    currentX += (targetX - currentX) * 0.10;
    currentY += (targetY - currentY) * 0.10;

    if (auraCore) {
      auraCore.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
    }

    // Opposite-direction parallax drift (~14px max) for Layer 0 spatial depth
    if (ambientLayer) {
      const normX = currentX / Math.max(window.innerWidth, 1) - 0.5;
      const normY = currentY / Math.max(window.innerHeight, 1) - 0.5;
      const px = (-normX * 28).toFixed(2);
      const py = (-normY * 24).toFixed(2);
      ambientLayer.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    }

    requestAnimationFrame(animateMotion);
  }
  requestAnimationFrame(animateMotion);

  function updateSpotlights(clientX, clientY) {
    for (let i = 0; i < spotlightNodes.length; i++) {
      const el = spotlightNodes[i];
      const rect = el.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;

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

  /* ── Smooth Fade/Slide Role Cycler ── */
  if (roleItems.length > 1) {
    let roleIdx = 0;
    window.setInterval(function () {
      const current = roleItems[roleIdx];
      current.classList.remove("is-active");
      current.classList.add("is-exit");

      roleIdx = (roleIdx + 1) % roleItems.length;
      const next = roleItems[roleIdx];
      next.classList.remove("is-exit");
      // Trigger reflow so transition starts cleanly from translateY(10px)
      void next.offsetWidth;
      next.classList.add("is-active");

      window.setTimeout(function () {
        current.classList.remove("is-exit");
      }, 540);
    }, 3200);
  }
})();
