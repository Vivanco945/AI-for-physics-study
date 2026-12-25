/* ------------------------------------------------------------------
   Shared motion layer: scroll progress, header state, pointer glow,
   and the neural / particle field behind every page.
------------------------------------------------------------------ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  const glow = document.getElementById("cursorGlow");
  const orb = document.getElementById("heroOrb");
  const backToTop = document.getElementById("backToTop");

  let scrollTicking = false;

  function updateScroll() {
    const top = window.scrollY || document.documentElement.scrollTop || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;

    document.documentElement.style.setProperty("--scroll-progress", ratio.toFixed(4));

    if (header) {
      header.classList.toggle("is-scrolled", top > 38);
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", top > 720);
    }
    scrollTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });

  updateScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* Pointer light and hero parallax */
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let pointerFrame = null;

  if (finePointer && (glow || orb)) {
    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (glow) {
        glow.style.opacity = "1";
        glow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      }

      if (orb) {
        const x = (pointerX / window.innerWidth - 0.5) * 2;
        const y = (pointerY / window.innerHeight - 0.5) * 2;
        orb.style.setProperty("--tilt-x", x.toFixed(3));
        orb.style.setProperty("--tilt-y", y.toFixed(3));
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      if (glow) glow.style.opacity = "0";
    });
  }

  /* ------------------------------------------------------------------
     Background field
     ------------------------------------------------------------------ */
  const canvas = document.getElementById("fieldCanvas");
  if (!canvas) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  const pointer = { x: null, y: null, active: false };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let linkDistance = 140;
  let animationId = 0;
  let isVisible = true;

  function makeNode() {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.08 + Math.random() * 0.24;

    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 0.9 + Math.random() * 1.7,
      hue: Math.random() > 0.72 ? "255, 209, 139" : "127, 245, 223",
      alpha: 0.22 + Math.random() * 0.42
    };
  }

  function resizeField() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(72, Math.max(32, Math.round(width / 20)));
    nodes = Array.from({ length: count }, makeNode);
    linkDistance = Math.max(94, Math.min(150, width * 0.112));

    if (reduceMotion) {
      drawField();
    }
  }

  function drawField() {
    context.clearRect(0, 0, width, height);

    // Soft connections
    context.lineWidth = 1;
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < linkDistance) {
          const alpha = (1 - distance / linkDistance) * 0.22;
          context.strokeStyle = `rgba(127, 245, 223, ${alpha.toFixed(3)})`;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
    }

    // Connections to the pointer feel like a small neural ensemble
    if (pointer.active) {
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 185) {
          const alpha = (1 - distance / 185) * 0.38;
          context.strokeStyle = `rgba(255, 209, 139, ${alpha.toFixed(3)})`;
          context.beginPath();
          context.moveTo(pointer.x, pointer.y);
          context.lineTo(node.x, node.y);
          context.stroke();

          const force = (1 - distance / 185) * 0.032;
          node.vx += (dx / (distance || 1)) * force;
          node.vy += (dy / (distance || 1)) * force;
        }
      }

      context.fillStyle = "rgba(255, 209, 139, 0.16)";
      context.beginPath();
      context.arc(pointer.x, pointer.y, 3.5, 0, Math.PI * 2);
      context.fill();
    }

    // Nodes
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      context.fillStyle = `rgba(${node.hue}, ${node.alpha.toFixed(3)})`;
      context.beginPath();
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fill();
    }

    // A very light layer of drifting stars
    context.fillStyle = "rgba(231, 250, 245, 0.10)";
    for (let i = 0; i < 20; i += 1) {
      const x = ((i * 137.5) % 100) / 100 * width;
      const y = ((i * 73.3) % 100) / 100 * height;
      context.fillRect(x, y, 1, 1);
    }
  }

  function updateField() {
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      node.x += node.vx;
      node.y += node.vy;

      // Gentle drag keeps the field calm
      node.vx *= 0.996;
      node.vy *= 0.996;

      // Keep a little life in the velocity
      if (Math.abs(node.vx) + Math.abs(node.vy) < 0.06) {
        const angle = Math.random() * Math.PI * 2;
        node.vx += Math.cos(angle) * 0.03;
        node.vy += Math.sin(angle) * 0.03;
      }

      if (node.x < -18) node.x = width + 18;
      if (node.x > width + 18) node.x = -18;
      if (node.y < -18) node.y = height + 18;
      if (node.y > height + 18) node.y = -18;
    }
  }

  function frame() {
    if (!isVisible) return;
    updateField();
    drawField();
    animationId = window.requestAnimationFrame(frame);
  }

  function startField() {
    if (reduceMotion) return;
    if (animationId) return;
    animationId = window.requestAnimationFrame(frame);
  }

  function stopField() {
    if (animationId) {
      window.cancelAnimationFrame(animationId);
      animationId = 0;
    }
  }

  window.addEventListener("resize", () => {
    resizeField();
    if (reduceMotion) drawField();
  });

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  }, { passive: true });

  window.addEventListener("blur", () => {
    pointer.active = false;
  });

  document.addEventListener("visibilitychange", () => {
    isVisible = !document.hidden;
    if (isVisible) {
      startField();
    } else {
      stopField();
    }
  });

  resizeField();
  if (reduceMotion) {
    drawField();
  } else {
    startField();
  }
})();
