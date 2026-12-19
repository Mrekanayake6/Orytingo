/* ============================================================
   ORYTINGO — Modular Christmas Decoration Pack
   Scoped under html.xmas-theme, toggled via orytingo_xmas
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "orytingo_xmas";
  const root = document.documentElement;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const isXmasActive = () => root.classList.contains("xmas-theme");

  const persistXmasState = (active) => {
    try {
      localStorage.setItem(STORAGE_KEY, active ? "on" : "off");
    } catch (e) {
      /* Ignore storage restrictions in private browsing */
    }
  };

  /* ------------------------------------------------------------
     1. Hero Wordmark Leading "O" Santa Hat
  ------------------------------------------------------------ */
  const attachHeroWordmarkHat = () => {
    const firstChar = document.querySelector("#heroCharsWrap .orytingo-char-span");
    if (!firstChar || firstChar.querySelector(".xmas-wordmark-hat")) return;

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "xmas-wordmark-hat");
    svg.setAttribute("viewBox", "0 0 64 50");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML =
      '<path d="M10 34 C16 14 34 4 50 14 L56 22 C44 19 38 25 41 34 Z" fill="#d62828"/>' +
      '<path d="M16 32 C22 18 35 11 49 16 C40 16 35 22 36 32 Z" fill="#b31d22" opacity="0.45"/>' +
      '<rect x="7" y="31" width="38" height="10" rx="5" fill="#ffffff" stroke="#e5e0d5" stroke-width="1.4"/>' +
      '<circle cx="55" cy="22" r="6" fill="#ffffff" stroke="#e5e0d5" stroke-width="1.4"/>';

    firstChar.appendChild(svg);
  };

  /* ------------------------------------------------------------
     2. Resize-Aware Header Fairy Lights Scalloped SVG Banner
  ------------------------------------------------------------ */
  const initFairyLights = () => {
    const navBar = document.getElementById("navBar") || document.querySelector(".nav-bar");
    if (!navBar) return null;

    let wrap = navBar.querySelector(".xmas-lights");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "xmas-lights";
      wrap.setAttribute("aria-hidden", "true");
      navBar.appendChild(wrap);
    }

    const PALETTE = [
      { fill: "#ff813e", glow: "rgba(255, 129, 62, 0.55)" },   /* signature orange */
      { fill: "#f4b942", glow: "rgba(244, 185, 66, 0.55)" },   /* warm gold */
      { fill: "#e63946", glow: "rgba(230, 57, 70, 0.5)" },     /* ruby red */
      { fill: "#2a9d6f", glow: "rgba(42, 157, 111, 0.48)" },   /* emerald */
      { fill: "#fff3d6", glow: "rgba(255, 224, 150, 0.6)" }    /* warm white */
    ];

    let lastWidth = 0;

    const renderLights = () => {
      if (!isXmasActive()) return;
      const w = Math.max(320, Math.round(navBar.clientWidth || window.innerWidth));
      if (Math.abs(w - lastWidth) < 12) return;
      lastWidth = w;

      const step = w < 640 ? 48 : 56;
      const count = Math.ceil(w / step);
      const segW = w / count;

      let wireD = "M 0 2";
      let bulbsMarkup = "";

      for (let i = 0; i < count; i++) {
        const x1 = i * segW;
        const x2 = (i + 1) * segW;
        const cx = (x1 + x2) / 2;
        const sagY = (i % 2 === 0) ? 10 : 11.5;

        wireD += ` Q ${cx.toFixed(1)} ${sagY.toFixed(1)} ${x2.toFixed(1)} 2`;

        const bulbY = 2 + (sagY - 2) * 0.5;
        const color = PALETTE[i % PALETTE.length];
        const delay = ((i * 0.29) % 2.4).toFixed(2);
        const dur = (2.1 + (i % 3) * 0.35).toFixed(2);

        bulbsMarkup +=
          `<g class="xmas-bulb" style="--twinkle-delay:${delay}s;--twinkle-dur:${dur}s">` +
            `<circle class="xmas-bulb-halo" cx="${cx.toFixed(1)}" cy="${(bulbY + 5.5).toFixed(1)}" r="7.5" fill="${color.glow}"/>` +
            `<rect class="xmas-bulb-cap" x="${(cx - 1.6).toFixed(1)}" y="${(bulbY - 0.5).toFixed(1)}" width="3.2" height="2.6" rx="0.8"/>` +
            `<path d="M ${(cx - 2.3).toFixed(1)} ${(bulbY + 2.2).toFixed(1)} Q ${cx.toFixed(1)} ${(bulbY + 10.5).toFixed(1)} ${(cx + 2.3).toFixed(1)} ${(bulbY + 2.2).toFixed(1)} Z" fill="${color.fill}"/>` +
          `</g>`;
      }

      wrap.innerHTML =
        `<svg viewBox="0 0 ${w} 26" preserveAspectRatio="none" xmlns="${SVG_NS}">` +
          `<path class="xmas-wire" d="${wireD}"/>` +
          bulbsMarkup +
        `</svg>`;
    };

    renderLights();

    let resizeTimer = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeTimer);
      resizeTimer = requestAnimationFrame(renderLights);
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(onResize).observe(navBar);
    } else {
      window.addEventListener("resize", onResize, { passive: true });
    }

    return renderLights;
  };

  /* ------------------------------------------------------------
     3. Battery-Friendly Ambient Snowfall Canvas
  ------------------------------------------------------------ */
  const initSnowfall = () => {
    let canvas = document.getElementById("xmasSnowCanvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "xmasSnowCanvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return { sync: () => {} };

    const reducedQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : { matches: false };

    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = 0;
    let lastTime = 0;

    const COLORS = [
      "rgba(125, 185, 232, ",  /* icy blue */
      "rgba(148, 163, 184, ",  /* silver-slate */
      "rgba(148, 163, 184, ",  /* silver-slate */
      "rgba(255, 129, 62, "    /* subtle warm orange sparkle */
    ];

    const createFlake = (startAtTop = false) => {
      const idx = Math.random();
      const color = idx < 0.44 ? COLORS[0] : (idx < 0.85 ? COLORS[1] : COLORS[3]);
      const isSparkle = color === COLORS[3];
      return {
        x: Math.random() * Math.max(width, 320),
        y: startAtTop ? -12 : Math.random() * Math.max(height, 480),
        r: isSparkle ? (1.4 + Math.random() * 1.4) : (1.6 + Math.random() * 2.4),
        vy: isSparkle ? (16 + Math.random() * 14) : (20 + Math.random() * 22),
        vx: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: isSparkle ? (0.34 + Math.random() * 0.25) : (0.36 + Math.random() * 0.34),
        color,
        isSparkle
      };
    };

    const resizeCanvas = () => {
      width = window.innerWidth || document.documentElement.clientWidth || 390;
      height = window.innerHeight || document.documentElement.clientHeight || 844;
      const maxDpr = width < 640 ? 1.25 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 28 : (width < 1024 ? 38 : 50);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(false));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      } else {
        while (flakes.length < targetCount) flakes.push(createFlake(false));
      }
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.fillStyle = `${f.color}${f.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (now) => {
      rafId = 0;
      if (!isXmasActive() || document.hidden || reducedQuery.matches) return;

      const dt = Math.min(0.05, (now - (lastTime || now)) / 1000 || 0.016);
      lastTime = now;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * 1.4;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * 9) * dt;

        if (f.y > height + 14) {
          flakes[i] = createFlake(true);
        } else if (f.x < -12) {
          f.x = width + 10;
        } else if (f.x > width + 12) {
          f.x = -10;
        }
      }

      drawParticles();
      rafId = requestAnimationFrame(step);
    };

    const sync = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }

      if (!isXmasActive()) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      resizeCanvas();

      if (reducedQuery.matches) {
        drawParticles();
        return;
      }

      if (!document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    let rz = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(sync);
    }, { passive: true });

    document.addEventListener("visibilitychange", sync);
    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", sync);
    }

    sync();
    return { sync };
  };

  /* ------------------------------------------------------------
     4. Floating Festive Mode Toggle Button
  ------------------------------------------------------------ */
  const initToggle = (onToggleCallbacks) => {
    let btn = document.querySelector(".xmas-toggle");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "xmas-toggle";
      btn.innerHTML =
        '<span class="xmas-toggle-icon" aria-hidden="true">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/>' +
          "</svg>" +
        "</span>" +
        '<span class="xmas-toggle-label"></span>' +
        '<span class="xmas-toggle-dot" aria-hidden="true"></span>';
      document.body.appendChild(btn);
    }

    const labelEl = btn.querySelector(".xmas-toggle-label");

    const syncButtonUI = () => {
      const active = isXmasActive();
      btn.setAttribute("aria-pressed", String(active));
      btn.setAttribute("aria-label", active ? "Disable Festive Winter Decorations" : "Enable Festive Winter Decorations");
      if (labelEl) {
        labelEl.textContent = active ? "Festive Mode" : "Festive Off";
      }
    };

    btn.addEventListener("click", () => {
      const next = !isXmasActive();
      root.classList.toggle("xmas-theme", next);
      persistXmasState(next);
      syncButtonUI();
      onToggleCallbacks.forEach((fn) => {
        if (typeof fn === "function") fn(next);
      });
      window.dispatchEvent(new CustomEvent("orytingo:xmas-change", { detail: { active: next } }));
    });

    syncButtonUI();
  };

  /* ------------------------------------------------------------
     Bootstrap
  ------------------------------------------------------------ */
  const init = () => {
    attachHeroWordmarkHat();
    const renderLights = initFairyLights();
    const snow = initSnowfall();
    initToggle([
      () => snow.sync(),
      (active) => {
        if (active && typeof renderLights === "function") renderLights();
      }
    ]);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
