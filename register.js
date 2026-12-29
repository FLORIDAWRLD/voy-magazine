(() => {
  "use strict";
  const link = document.getElementById("micDrop");
  const mic = link && link.querySelector(".mic-falling");
  const impact = link && link.querySelector(".mic-impact");
  const shadow = link && link.querySelector(".mic-shadow");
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

  const micExit = link && link.querySelector(".mic-exit");
  const micImage = link && link.querySelector(".mic-3d-image");
  const flash = link && link.querySelector(".mic-flash");

  function startIdle() {
    if (motion.matches || !micImage) return;
    micImage.classList.add("is-floating");
  }

  function stopIdle() {
    if (micImage) micImage.classList.remove("is-floating");
  }

  function playDrop(disappear) {
    animations.forEach(a => a.cancel());
    animations = [];
    stopIdle();
    if (motion.matches || !mic || !mic.animate) return;
    const duration = 950;
    const drop = mic.animate([
      { offset: 0, transform: "translateY(-220px) rotate(-85deg)", opacity: 0, easing: "cubic-bezier(.45,0,.9,.6)" },
      { offset: .12, opacity: 1 },
      { offset: .62, transform: "translateY(0) rotate(0deg)", opacity: 1, easing: "ease-out" },
      { offset: .76, transform: "translateY(-20px) rotate(-8deg)", opacity: 1, easing: "ease-in" },
      { offset: .9, transform: "translateY(0) rotate(2deg)", opacity: 1 },
      { offset: 1, transform: "translateY(0) rotate(0deg)", opacity: 1 }
    ], { duration, fill: "none" });
    animations.push(drop);
    animations.push(shadow.animate([
      { offset: 0, opacity: .1, transform: "scale(.35)" },
      { offset: .62, opacity: .65, transform: "scale(1)" },
      { offset: .76, opacity: .4, transform: "scale(.85)" },
      { offset: 1, opacity: .65, transform: "scale(1)" }
    ], { duration }));
    animations.push(impact.animate([
      { offset: 0, opacity: 0, transform: "scale(.5)" },
      { offset: .61, opacity: 0, transform: "scale(.5)" },
      { offset: .65, opacity: .9, transform: "scale(.6)" },
      { offset: 1, opacity: 0, transform: "scale(1.5)" }
    ], { duration }));

    if (disappear) {
      animations.push(micExit.animate([
        { offset: 0, opacity: 1, transform: "scale(1)", filter: "brightness(1)", easing: "ease-in" },
        { offset: .35, opacity: .85, transform: "scale(1.04)", filter: "brightness(1.6)", easing: "ease-in" },
        { offset: 1, opacity: 0, transform: "scale(.12)", filter: "brightness(1.8)" }
      ], { delay: duration, duration: 380, fill: "forwards" }));
      animations.push(shadow.animate([
        { opacity: .65 },
        { opacity: 0 }
      ], { delay: duration, duration: 380, fill: "forwards" }));
      animations.push(flash.animate([
        { offset: 0, opacity: 0, transform: "scale(.4)" },
        { offset: .35, opacity: .9, transform: "scale(.9)" },
        { offset: 1, opacity: 0, transform: "scale(1.25)" }
      ], { delay: duration + 60, duration: 340, fill: "none" }));
    } else {
      drop.onfinish = () => startIdle();
      if (motion.matches) stopIdle();
    }
  }

  function resetMic() {
    window.clearTimeout(timer);
    timer = null;
    animations.forEach(a => {
      a.onfinish = null;
      a.cancel();
    });
    animations = [];
    status.textContent = "Continues to Stripe checkout";
    stopIdle();
    startIdle();
  }

  if (link) {
    playDrop(false);
    link.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (timer !== null) {
        e.preventDefault();
        return;
      }
      if (motion.matches || !mic || !mic.animate) return; // Follow the normal link immediately.
      e.preventDefault();
      playDrop(true);
      status.textContent = "Opening Stripe checkout…";
      timer = window.setTimeout(() => {
        window.location.assign(link.href);
        // Reset in case navigation is interrupted.
        timer = window.setTimeout(resetMic, 2000);
      }, 1400);
    });
    const changeMotion = () => {
      if (motion.matches) {
        if (timer !== null) {
          // Keep the microphone still while the clicked checkout opens.
          animations.forEach(a => {
            a.onfinish = null;
            a.cancel();
          });
          animations = [];
        } else {
          resetMic();
        }
        stopIdle();
      } else if (timer === null) {
        startIdle();
      }
    };
    if (motion.addEventListener) motion.addEventListener("change", changeMotion);
    window.addEventListener("pageshow", e => {
      if (e.persisted || timer !== null) resetMic();
    });
  }
})();
