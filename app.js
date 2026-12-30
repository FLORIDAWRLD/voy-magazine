/* VOY MAGAZINE — By 1FMStudio
   Real-time 3D Golden Eclipse Canvas, Navigation Drawer, Nominee Filters & Netlify Forms AJAX */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Glassmorphic Section Jump Drawer */
  const menuToggle = document.getElementById("menuToggle");
  const navDrawer = document.getElementById("navDrawer");

  function setDrawerOpen(open) {
    if (!menuToggle || !navDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    navDrawer.hidden = !open;
  }

  if (menuToggle && navDrawer) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    navDrawer.querySelectorAll("[data-close-drawer]").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (!navDrawer.hidden && !navDrawer.contains(e.target) && !menuToggle.contains(e.target)) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !navDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* 2. Real-time Golden-Amber 3D New Moon / Accretion Eclipse Canvas */
  const canvas = document.getElementById("eclipseCanvas");
  const orbitCards = Array.from(document.querySelectorAll(".orbit-card"));

  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    const particles = [];
    const PARTICLE_COUNT = 340;

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const isDisk = i < 240;
        particles.push({
          angle: Math.random() * Math.PI * 2,
          radius: isDisk ? 0.92 + Math.random() * 1.45 : 0.85 + Math.random() * 0.55,
          speed: (isDisk ? 0.0022 : 0.0014) + Math.random() * 0.0032,
          size: 0.7 + Math.random() * 1.9,
          alpha: 0.25 + Math.random() * 0.7,
          tilt: isDisk ? 0.24 + (Math.random() - 0.5) * 0.14 : 0.92 + (Math.random() - 0.5) * 0.15,
          isDisk,
          hueShift: Math.random(),
        });
      }
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    initParticles();
    resize();

    function drawFrame(time) {
      const t = time * 0.001;
      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;

      // Subtle parallax on orbiting glass cards
      if (!prefersReducedMotion) {
        orbitCards.forEach((card, idx) => {
          const factor = Number(card.dataset.parallax || 16);
          const floatY = Math.sin(t * 0.9 + idx * 1.7) * 6;
          const rot = idx % 2 === 0 ? -9 : 11;
          card.style.transform = `translate3d(${(pointerX * factor).toFixed(1)}px, ${(pointerY * factor + floatY).toFixed(1)}px, 0) rotate(${rot}deg)`;
        });
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + pointerX * 18;
      const cy = height * 0.61 + pointerY * 14;
      const coreR = Math.min(width, height) * (width < 680 ? 0.165 : 0.145);

      // Outer golden-amber volumetric nebula halo
      const halo = ctx.createRadialGradient(cx, cy, coreR * 0.65, cx, cy, coreR * 3.1);
      halo.addColorStop(0, "rgba(245, 230, 196, 0.28)");
      halo.addColorStop(0.24, "rgba(229, 169, 59, 0.34)");
      halo.addColorStop(0.55, "rgba(150, 92, 22, 0.14)");
      halo.addColorStop(1, "rgba(4, 4, 6, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal accretion smear glow
      ctx.save();
      ctx.translate(cx, cy + coreR * 0.1);
      ctx.scale(2.3, 0.42);
      const smear = ctx.createRadialGradient(0, 0, coreR * 0.35, 0, 0, coreR * 1.35);
      smear.addColorStop(0, "rgba(245, 230, 196, 0.42)");
      smear.addColorStop(0.45, "rgba(229, 169, 59, 0.26)");
      smear.addColorStop(1, "rgba(4, 4, 6, 0)");
      ctx.fillStyle = smear;
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Back half of swirling golden dust particles
      for (const p of particles) {
        if (!prefersReducedMotion) p.angle += p.speed;
        const sinA = Math.sin(p.angle);
        if (sinA < 0) {
          const px = cx + Math.cos(p.angle) * coreR * p.radius * (p.isDisk ? 1.55 : 1.05);
          const py = cy + sinA * coreR * p.radius * p.tilt + (p.isDisk ? coreR * 0.08 : 0);
          const shimmer = 0.65 + 0.35 * Math.sin(t * 2.4 + p.angle * 3);
          ctx.fillStyle = p.hueShift > 0.65
            ? `rgba(245, 230, 196, ${(p.alpha * shimmer).toFixed(3)})`
            : `rgba(229, 169, 59, ${(p.alpha * shimmer).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Gravitational lensing photon ring
      ctx.save();
      ctx.strokeStyle = "rgba(245, 230, 196, 0.78)";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "rgba(229, 169, 59, 0.9)";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Pitch-black New Moon / Event Horizon core
      const coreGrad = ctx.createRadialGradient(cx, cy, coreR * 0.2, cx, cy, coreR);
      coreGrad.addColorStop(0, "#020203");
      coreGrad.addColorStop(0.84, "#040406");
      coreGrad.addColorStop(1, "rgba(229, 169, 59, 0.32)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Front luminous equatorial crescent passing in front of the void
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy + coreR * 0.12, coreR * 1.48, coreR * 0.22, 0, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.strokeStyle = "rgba(245, 230, 196, 0.72)";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "#E5A93B";
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();

      // Front half of swirling golden dust particles
      for (const p of particles) {
        const sinA = Math.sin(p.angle);
        if (sinA >= 0) {
          const px = cx + Math.cos(p.angle) * coreR * p.radius * (p.isDisk ? 1.55 : 1.05);
          const py = cy + sinA * coreR * p.radius * p.tilt + (p.isDisk ? coreR * 0.08 : 0);
          const shimmer = 0.65 + 0.35 * Math.sin(t * 2.4 + p.angle * 3);
          ctx.fillStyle = p.hueShift > 0.55
            ? `rgba(245, 230, 196, ${(p.alpha * shimmer).toFixed(3)})`
            : `rgba(212, 175, 55, ${(p.alpha * shimmer).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        window.requestAnimationFrame(drawFrame);
      }
    }

    window.requestAnimationFrame(drawFrame);
  }

  /* 3. Interactive Nominee Slate Filters */
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
  const nomineeCards = Array.from(document.querySelectorAll(".nominee-card"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      nomineeCards.forEach((card) => {
        const cats = (card.dataset.categories || "").split(/\s+/);
        const show = selected === "all" || cats.includes(selected);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* Quick "Select in Survey" buttons on nominee cards */
  const surveyForm = document.getElementById("voySurveyForm");
  document.querySelectorAll("[data-select-nominee]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nominee = btn.dataset.selectNominee;
      if (surveyForm && nominee) {
        const radio = surveyForm.querySelector(`input[name="voice_of_the_year"][value="${CSS.escape(nominee)}"]`);
        if (radio) {
          radio.checked = true;
          const surveyConfirm = document.getElementById("surveyConfirm");
          if (surveyConfirm && !surveyConfirm.hidden) {
            surveyConfirm.hidden = true;
            surveyForm.hidden = false;
          }
        }
      }
      const surveyEl = document.getElementById("survey");
      if (surveyEl) surveyEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* 4. Official Voice of the Year Survey — Netlify Forms AJAX Submit */
  const surveyConfirm = document.getElementById("surveyConfirm");
  const confirmSummary = document.getElementById("confirmSummary");
  const surveyError = document.getElementById("surveyError");
  const submitBtn = document.getElementById("surveySubmitBtn");
  const voteAgainBtn = document.getElementById("voteAgainBtn");

  if (surveyForm) {
    surveyForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (surveyError) {
        surveyError.hidden = true;
        surveyError.textContent = "";
      }

      const formData = new FormData(surveyForm);
      const voicePick = formData.get("voice_of_the_year") || "";
      const soundLane = formData.get("next_florida_sound") || "";

      if (submitBtn) {
        submitBtn.disabled = true;
      }

      try {
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData).toString(),
        });

        if (!response.ok) {
          throw new Error(`Submission returned status ${response.status}`);
        }

        if (confirmSummary) {
          confirmSummary.textContent = `Recorded your pick (${voicePick}) and next sound lane (${soundLane}) for VOY MAGAZINE's 2026 Voice of the Year survey.`;
        }
        surveyForm.hidden = true;
        if (surveyConfirm) surveyConfirm.hidden = false;
      } catch (_err) {
        if (surveyError) {
          surveyError.textContent = "We couldn't submit your ballot right now. Please try again in a moment or vote via @1FMStudio on X.";
          surveyError.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
        }
      }
    });
  }

  if (voteAgainBtn && surveyForm && surveyConfirm) {
    voteAgainBtn.addEventListener("click", () => {
      surveyForm.reset();
      surveyConfirm.hidden = true;
      surveyForm.hidden = false;
    });
  }

  /* 5. Top-Level Tabs: VOY MAGAZINE / FLORIDA WORLD MUZIK TOUR + Morph Loading Outro */
  const tabButtons = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));
  const views = {
    voy: document.getElementById("view-voy"),
    tour: document.getElementById("view-tour"),
    underground: document.getElementById("view-underground"),
  };
  const morphOverlay = document.getElementById("morphOverlay");
  const morphCanvas = document.getElementById("morphCanvas");
  const morphCaption = document.getElementById("morphCaption");
  const morphBar = document.getElementById("morphProgressBar");
  const tabAnnouncer = document.getElementById("tabAnnouncer");
  const TAB_LABELS = { voy: "VOY MAGAZINE", tour: "FLORIDA WORLD MUZIK TOUR", underground: "UNDERGROUND ARTISTS" };
  const TOUR_HASHES = ["#florida-world-muzik-tour", "#tour", "#tour-mission", "#tour-documentary", "#tour-mixtape", "#tour-new-moon", "#tour-nil-fund"];
  let currentTab = "voy";
  let morphing = false;
  let morphTimers = [];

  function tabForHash(hash) {
    if (!hash) return null;
    if (TOUR_HASHES.includes(hash)) return "tour";
    const el = document.getElementById(hash.slice(1));
    if (el && views.tour && views.tour.contains(el)) return "tour";
    if (el && views.voy && views.voy.contains(el)) return "voy";
    if (el && views.underground && views.underground.contains(el)) return "underground";
    return null;
  }

  function applyTab(tab) {
    currentTab = tab;
    Object.keys(views).forEach((key) => {
      if (views[key]) views[key].hidden = key !== tab;
    });
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      if (btn.classList.contains("site-tab")) btn.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll("[data-drawer-for]").forEach((list) => {
      list.hidden = list.dataset.drawerFor !== tab;
    });
    const label = document.getElementById("drawerSectionsLabel");
    if (label) label.textContent = TAB_LABELS[tab] + " SECTIONS";
    document.title = tab === "tour"
      ? "FLORIDA WORLD MUZIK TOUR | VOY MAGAZINE — By 1FMStudio"
      : tab === "underground"
      ? "UNDERGROUND ARTISTS | VOY MAGAZINE — By 1FMStudio"
      : "VOY MAGAZINE — Voice of the Year (2026) | By 1FMStudio";
    window.dispatchEvent(new Event("resize"));
  }

  function scrollToHash(hash) {
    if (!hash || TOUR_HASHES.slice(0, 2).includes(hash)) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "auto" });
  }

  function clearMorph() {
    morphTimers.forEach((id) => window.clearTimeout(id));
    morphTimers = [];
    if (!morphOverlay) return;
    morphOverlay.classList.remove("is-visible", "phase-alien", "phase-out", "is-reduced");
    morphOverlay.hidden = true;
    morphOverlay.setAttribute("aria-hidden", "true");
    if (morphBar) morphBar.style.width = "0%";
    morphing = false;
  }

  /* Procedural holographic reptilian-scale mesh sweep */
  function drawScaleSweep(progress) {
    if (!morphCanvas) return;
    const ctx = morphCanvas.getContext("2d");
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (morphCanvas.width !== Math.floor(w * dpr) || morphCanvas.height !== Math.floor(h * dpr)) {
      morphCanvas.width = Math.floor(w * dpr);
      morphCanvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const palette = ["#E5A93B", "#00FF88", "#00E5FF", "#9B5CFF"];
    const sweepX = -w * 0.3 + progress * w * 1.6;
    const size = Math.max(22, Math.min(w, h) / 22);
    const rowH = size * 0.62;
    let row = 0;
    for (let y = -rowH; y < h + rowH; y += rowH, row++) {
      const offset = row % 2 === 0 ? 0 : size / 2;
      for (let x = -size; x < w + size; x += size) {
        const cx = x + offset;
        const dist = Math.abs(cx - sweepX);
        const band = Math.max(0, 1 - dist / (w * 0.28));
        if (band <= 0.01) continue;
        const ripple = 0.5 + 0.5 * Math.sin(cx * 0.02 + y * 0.03 - progress * 14);
        const colorIndex = Math.floor(((cx / w) * 2 + progress * 3 + row * 0.15) % palette.length);
        ctx.beginPath();
        ctx.arc(cx, y, size * 0.52, Math.PI, 0, false);
        ctx.strokeStyle = palette[(colorIndex + palette.length) % palette.length];
        ctx.globalAlpha = Math.min(0.85, band * (0.35 + 0.65 * ripple));
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Sweeping light band
    const grad = ctx.createLinearGradient(sweepX - w * 0.2, 0, sweepX + w * 0.2, 0);
    grad.addColorStop(0, "rgba(0, 229, 255, 0)");
    grad.addColorStop(0.5, "rgba(155, 92, 255, 0.16)");
    grad.addColorStop(1, "rgba(0, 255, 136, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function runMorphCanvas(duration) {
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      drawScaleSweep(p);
      if (morphBar) morphBar.style.width = Math.round(p * 100) + "%";
      if (p < 1 && morphing) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function switchTab(tab, hash, updateHash) {
    if (!views[tab] || morphing) return;
    if (tab === currentTab) {
      if (hash) scrollToHash(hash);
      return;
    }
    const finish = () => {
      applyTab(tab);
      if (updateHash !== false) {
        const next = hash || (tab === "tour" ? "#florida-world-muzik-tour" : tab === "underground" ? "#underground-artists" : "#top");
        if (history.replaceState) history.replaceState(null, "", next);
      }
      scrollToHash(hash || "");
      if (tabAnnouncer) tabAnnouncer.textContent = TAB_LABELS[tab] + " tab";
    };

    if (!morphOverlay) {
      finish();
      return;
    }

    morphing = true;
    if (morphCaption) morphCaption.textContent = "TUNING FREQUENCY · " + TAB_LABELS[tab];
    morphOverlay.hidden = false;
    morphOverlay.setAttribute("aria-hidden", "false");

    if (prefersReducedMotion) {
      morphOverlay.classList.add("is-reduced");
      window.requestAnimationFrame(() => morphOverlay.classList.add("is-visible"));
      morphTimers.push(window.setTimeout(() => {
        finish();
        morphOverlay.classList.remove("is-visible");
        morphTimers.push(window.setTimeout(clearMorph, 140));
      }, 180));
      // Safety cleanup
      morphTimers.push(window.setTimeout(clearMorph, 1200));
      return;
    }

    window.requestAnimationFrame(() => morphOverlay.classList.add("is-visible"));
    runMorphCanvas(1000);
    morphTimers.push(window.setTimeout(() => morphOverlay.classList.add("phase-alien"), 260));
    morphTimers.push(window.setTimeout(() => {
      finish();
      morphOverlay.classList.add("phase-out");
    }, 640));
    morphTimers.push(window.setTimeout(() => morphOverlay.classList.remove("is-visible"), 860));
    morphTimers.push(window.setTimeout(clearMorph, 1060));
    // Safety: never leave the overlay blocking clicks
    morphTimers.push(window.setTimeout(clearMorph, 2200));
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab, null, true));
  });

  const siteTabs = Array.from(document.querySelectorAll(".site-tab"));
  siteTabs.forEach((btn, i) => {
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = siteTabs[(i + (e.key === "ArrowRight" ? 1 : siteTabs.length - 1)) % siteTabs.length];
      next.focus();
      switchTab(next.dataset.tab, null, true);
    });
  });

  document.querySelectorAll("[data-tab][data-scroll], button[data-tab]:not([role='tab'])").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab, btn.dataset.scroll || null, true));
  });

  // Drawer links: switch to the owning tab before jumping to the section
  document.querySelectorAll(".drawer-links a[href^='#']").forEach((link) => {
    link.addEventListener("click", (e) => {
      const hash = link.getAttribute("href");
      const owner = tabForHash(hash) || "voy";
      if (owner !== currentTab) {
        e.preventDefault();
        switchTab(owner, hash, true);
      }
    });
  });

  // Brand logo returns to the VOY MAGAZINE top
  document.querySelectorAll(".nav-brand").forEach((brand) => {
    brand.addEventListener("click", (e) => {
      if (currentTab !== "voy") {
        e.preventDefault();
        switchTab("voy", "#top", true);
      }
    });
  });

  window.addEventListener("hashchange", () => {
    const owner = tabForHash(location.hash);
    if (owner && owner !== currentTab) switchTab(owner, location.hash, false);
  });

  // Initial route
  const initialTab = tabForHash(location.hash);
  if (initialTab === "tour") {
    applyTab("tour");
    window.setTimeout(() => scrollToHash(location.hash), 60);
  } else if (initialTab === "underground") {
    applyTab("underground");
    window.setTimeout(() => scrollToHash(location.hash), 60);
  } else {
    applyTab("voy");
  }

  window.addEventListener("pageshow", () => {
    if (morphOverlay && !morphing) clearMorph();
  });

})();
