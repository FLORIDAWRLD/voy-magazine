(() => {
  "use strict";
  const link = document.getElementById("micDrop");
  const status = document.getElementById("micDropStatus");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("navDrawer");
  let timer = null;
  let animations = [];

  function closeDrawer() {
    if (!drawer || !toggle) return;
    drawer.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", closeDrawer));
    document.addEventListener("click", e => {
      if (!drawer.hidden && !drawer.contains(e.target) && !toggle.contains(e.target)) closeDrawer();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !drawer.hidden) {
        closeDrawer();
        toggle.focus();
      }
    });
  }


  const stage = document.getElementById("micStage");
  const falling = link && link.querySelector(".mic-falling");
  const image = link && link.querySelector(".mic-3d-image");
  const floor = stage && stage.querySelector(".mic-stage-line");
  const impact = stage && stage.querySelector(".mic-impact");
  const saveSeat = document.getElementById("saveSeat");
  const hint = document.getElementById("micSaveHint");
  let state = "ready";
  let keyboardActivated = false;

  if (link && stage && falling && image && floor && impact && saveSeat) {
    function revealSeat() {
      if (state === "dropped") return;
      state = "dropped";
      window.clearTimeout(timer);
      timer = null;
      const active = document.activeElement;
      const restoreFocus = keyboardActivated || active === link;
      link.hidden = true;
      stage.classList.remove("is-dropping");
      stage.classList.add("is-dropped");
      if (hint) hint.hidden = true;
      animations.forEach(a => {
        a.onfinish = null;
        a.cancel();
      });
      animations = [];
      saveSeat.hidden = false;
      status.textContent = "Select Save a Seat to continue to Stripe checkout";
      if (restoreFocus) saveSeat.focus({ preventScroll: true });
    }

    function fadeOut() {
      animations.forEach(a => {
        a.onfinish = null;
        a.cancel();
      });
      animations = [];
      window.clearTimeout(timer);
      falling.style.transform = "none";
      if (falling.animate) {
        const fade = falling.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: "ease-out",
          fill: "forwards"
        });
        animations.push(fade);
        fade.onfinish = revealSeat;
      }
      timer = window.setTimeout(revealSeat, falling.animate ? 280 : 0);
    }

    const song = document.getElementById("tourSong");
    const nowPlaying = document.getElementById("nowPlaying");
    const songToggle = document.getElementById("songToggle");
    function playSong() {
      if (!song) return;
      if (nowPlaying) nowPlaying.hidden = false;
      const p = song.play();
      if (p && p.catch) p.catch(() => { if (songToggle) { songToggle.textContent = "▶ Play"; songToggle.setAttribute("aria-pressed", "false"); } });
    }
    if (song && songToggle) {
      songToggle.addEventListener("click", () => {
        if (song.paused) { song.play(); songToggle.textContent = "❚❚ Pause"; songToggle.setAttribute("aria-pressed", "true"); }
        else { song.pause(); songToggle.textContent = "▶ Play"; songToggle.setAttribute("aria-pressed", "false"); }
      });
      song.addEventListener("ended", () => { songToggle.textContent = "▶ Play"; songToggle.setAttribute("aria-pressed", "false"); });
    }

    link.addEventListener("click", e => {
      e.preventDefault();
      if (state !== "ready") return;
      playSong();
      state = "dropping";
      keyboardActivated = e.detail === 0;
      stage.classList.add("is-dropping");
      link.setAttribute("aria-disabled", "true");

      if (motion.matches) {
        fadeOut();
        return;
      }
      if (!falling.animate) {
        revealSeat();
        return;
      }

      const duration = 900;
      const floorTop = floor.getBoundingClientRect().top;
      const height = image.offsetHeight;
      const centerY = falling.getBoundingClientRect().top + falling.getBoundingClientRect().height / 2;
      // The microphone lies nearly horizontal after rotating 62 degrees.
      const landingY = floorTop - height * .165 - centerY;
      const hoverStyle = window.getComputedStyle(image).transform;
      let initialRotation = 0;
      if (hoverStyle && hoverStyle.startsWith("matrix(")) {
        const values = hoverStyle.slice(7, -1).split(",").map(Number);
        initialRotation = Math.atan2(values[1], values[0]) * 180 / Math.PI;
      }

      const frames = [];
      const frame = (offset, x, y, rotation, opacity = 1) => {
        frames.push({
          offset,
          transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rotation.toFixed(2)}deg)`,
          opacity
        });
      };
      frame(0, 0, 0, initialRotation);
      frame(.12, 0, -7, -7);
      const steps = 12;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        frame(.12 + .54 * t, 6 * t * t, -7 + (landingY + 7) * t * t, -7 + 69 * t);
      }
      frame(.76, 9, landingY - 17, 57, 1);
      frame(.85, 11, landingY, 62, .75);
      frame(1, 12, landingY, 63, 0);

      const drop = falling.animate(frames, { duration, easing: "linear", fill: "forwards" });
      animations.push(drop);
      animations.push(impact.animate([
        { opacity: 0, transform: "translateX(-50%) scaleX(.45)" },
        { offset: .22, opacity: 1, transform: "translateX(-50%) scaleX(.85)" },
        { opacity: 0, transform: "translateX(-50%) scaleX(1.25)" }
      ], { delay: duration * .66, duration: duration * .34, easing: "ease-out", fill: "none" }));
      drop.onfinish = revealSeat;
      timer = window.setTimeout(revealSeat, duration + 100);
    });

    const changeMotion = () => {
      if (motion.matches && state === "dropping") fadeOut();
    };
    if (motion.addEventListener) motion.addEventListener("change", changeMotion);
    else if (motion.addListener) motion.addListener(changeMotion);
  }
})();
