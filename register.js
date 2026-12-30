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
  const form = document.getElementById("regForm");
  const result = document.getElementById("ticketResult");
  let state = "ready";
  let keyboardActivated = false;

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

  if (link && stage && falling && image && floor && impact && saveSeat && form) {
    function revealForm() {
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
      form.hidden = false;
      status.textContent = "Enter your details and select Get My Ticket";
      const nameInput = document.getElementById("regName");
      if (restoreFocus && nameInput) nameInput.focus({ preventScroll: true });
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
        fade.onfinish = revealForm;
      }
      timer = window.setTimeout(revealForm, falling.animate ? 280 : 0);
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
        revealForm();
        return;
      }

      const duration = 980;
      const floorTop = floor.getBoundingClientRect().top;
      const ticketRect = falling.getBoundingClientRect();
      const landingY = Math.max(24, floorTop - ticketRect.bottom + 6);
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
      // Wide, flat ticket: small tilt, then a drop onto the line, a short bounce, and a fade.
      frame(0, 0, 0, initialRotation);
      frame(.14, 0, -10, -8);
      frame(.28, 2, -4, 7);
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        frame(.28 + .42 * t, 2 + 8 * t, -4 + (landingY + 4) * t * t, 7 - 16 * t);
      }
      frame(.78, 10, landingY - 14, -6, 1);
      frame(.88, 11, landingY, -9, .85);
      frame(1, 12, landingY + 2, -10, 0);

      const drop = falling.animate(frames, { duration, easing: "linear", fill: "forwards" });
      animations.push(drop);
      animations.push(impact.animate([
        { opacity: 0, transform: "translateX(-50%) scaleX(.35)" },
        { offset: .28, opacity: 1, transform: "translateX(-50%) scaleX(1)" },
        { opacity: 0, transform: "translateX(-50%) scaleX(1.35)" }
      ], { delay: duration * .70, duration: duration * .30, easing: "ease-out", fill: "none" }));
      drop.onfinish = revealForm;
      timer = window.setTimeout(revealForm, duration + 120);
    });

    const changeMotion = () => {
      if (motion.matches && state === "dropping") fadeOut();
    };
    if (motion.addEventListener) motion.addEventListener("change", changeMotion);
    else if (motion.addListener) motion.addListener(changeMotion);
  }

  const FORM_ENDPOINT = "https://formsubmit.co/ajax/1fmstudio@proton.me";
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  function makeTicketNumber() {
    const chars = [];
    const limit = 256 - (256 % ALPHABET.length);
    while (chars.length < 6) {
      const buf = new Uint8Array(8);
      crypto.getRandomValues(buf);
      for (let i = 0; i < buf.length && chars.length < 6; i++) {
        if (buf[i] < limit) chars.push(ALPHABET[buf[i] % ALPHABET.length]);
      }
    }
    return "VOY-2027-" + chars.join("");
  }

  function clean(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = !message;
  }

  function isActivationNeeded(data) {
    const success = data && data.success;
    const failed = success === false || success === "false";
    const message = String((data && data.message) || "");
    return failed && /activat/i.test(message);
  }

  function isSuccess(data) {
    return data && (data.success === true || data.success === "true");
  }

  const ticketState = { name: "", nominee: "", number: "" };

  function fillPersonalTicket(name, nominee, number) {
    ticketState.name = name;
    ticketState.nominee = nominee;
    ticketState.number = number;
    document.getElementById("ticketName").textContent = name;
    document.getElementById("ticketNominee").textContent = nominee;
    document.getElementById("ticketNumber").textContent = number;
    document.getElementById("ticketStubNumber").textContent = number;
    const label = document.getElementById("ticketBarcodeText");
    if (label) label.textContent = number;
    renderBarcode(document.getElementById("ticketBarcode"), number);
  }

  function revealResult(options) {
    form.hidden = true;
    result.hidden = false;
    saveSeat.hidden = false;
    const note = document.getElementById("ticketResultNote");
    if (options.failed) {
      note.textContent = "Your personal ticket";
      showError(document.getElementById("regSendError"), options.error);
      status.textContent = "We couldn't send your registration email. Your ticket is below, and you can still Save a Seat.";
    } else {
      note.textContent = "You're registered. Here's your personal ticket.";
      showError(document.getElementById("regSendError"), "");
      status.textContent = "Your personal ticket is ready. Select Save a Seat to continue to Stripe checkout";
    }
    const download = document.getElementById("downloadTicket");
    if (download) download.focus({ preventScroll: true });
  }

  if (form && result && saveSeat) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const errorEl = document.getElementById("regError");
      showError(errorEl, "");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const name = clean(document.getElementById("regName").value);
      const email = clean(document.getElementById("regEmail").value);
      const nomineeRaw = clean(document.getElementById("regNominee").value);
      const nominee = nomineeRaw || "Fan's choice";
      const honey = document.getElementById("regHoney").value;
      if (!name) {
        showError(errorEl, "Please enter your name.");
        document.getElementById("regName").focus();
        return;
      }
      const ticketNumber = makeTicketNumber();
      const submit = document.getElementById("regSubmit");
      submit.disabled = true;
      submit.textContent = "Getting your ticket…";

      const payload = {
        name,
        email,
        nominee,
        ticket_number: ticketNumber,
        _subject: "New Florida Muzik Voice of the Year Registration — " + ticketNumber,
        _template: "table",
        _captcha: "false",
        _autoresponse: "Thank you for registering for Florida Muzik Voice of the Year, " + name + "! Your personal ticket number is " + ticketNumber + ". Nominee: " + nominee + ". Tour dates to be announced. — 1FMStudio",
        _honey: honey
      };

      let failed = false;
      let errorMessage = "";
      if (honey) {
        failed = false;
      } else {
        try {
          const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify(payload)
          });
          let data = null;
          try { data = await response.json(); } catch (err) { data = null; }
          if (isSuccess(data)) {
            failed = false;
          } else if (isActivationNeeded(data)) {
            console.info("FormSubmit activation is still needed.", data);
            failed = false;
          } else {
            failed = true;
            errorMessage = "We couldn't email your ticket just now. You can still download it and continue to Save a Seat.";
            console.warn("Registration email was not sent.", response.status, data);
          }
        } catch (err) {
          failed = true;
          errorMessage = "We couldn't email your ticket just now. You can still download it and continue to Save a Seat.";
          console.warn("Registration email request failed.", err);
        }
      }

      fillPersonalTicket(name, nominee, ticketNumber);
      revealResult({ failed, error: errorMessage });
      submit.disabled = false;
      submit.textContent = "Get My Ticket";
    });
  }


  // Code 128 set B. Widths are bar, space, bar, space, bar, space.
  const CODE128 = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
    "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
    "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
    "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
    "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
    "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
    "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
    "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
    "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
    "114131","311141","411131","211412","211214","211232","2331112"
  ];
  const CODE128_START_B = 104;
  const CODE128_STOP = 106;

  function code128BValues(text) {
    const values = [CODE128_START_B];
    for (const ch of text) {
      const code = ch.charCodeAt(0);
      if (code < 32 || code > 126) throw new Error("Character not in Code 128 set B");
      values.push(code - 32);
    }
    let sum = values[0];
    for (let i = 1; i < values.length; i++) sum += values[i] * i;
    values.push(sum % 103);
    values.push(CODE128_STOP);
    return values;
  }

  function code128Modules(text) {
    const values = code128BValues(text);
    const modules = [];
    values.forEach(value => {
      const pattern = CODE128[value];
      for (let i = 0; i < pattern.length; i++) {
        const width = Number(pattern[i]);
        const bar = i % 2 === 0;
        for (let n = 0; n < width; n++) modules.push(bar);
      }
    });
    return modules;
  }

  function renderBarcode(svg, text) {
    if (!svg) return;
    const modules = code128Modules(text);
    const quiet = 10;
    const moduleW = 2;
    const barH = 64;
    const width = (modules.length + quiet * 2) * moduleW;
    svg.setAttribute("viewBox", "0 0 " + width + " " + barH);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(barH));
    svg.setAttribute("aria-label", "Code 128 barcode " + text);
    svg.setAttribute("shape-rendering", "crispEdges");
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "0");
    bg.setAttribute("width", String(width));
    bg.setAttribute("height", String(barH));
    bg.setAttribute("fill", "#ffffff");
    svg.appendChild(bg);
    let i = 0;
    while (i < modules.length) {
      if (!modules[i]) { i++; continue; }
      let j = i + 1;
      while (j < modules.length && modules[j]) j++;
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", String((quiet + i) * moduleW));
      rect.setAttribute("y", "0");
      rect.setAttribute("width", String((j - i) * moduleW));
      rect.setAttribute("height", String(barH));
      rect.setAttribute("fill", "#000000");
      svg.appendChild(rect);
      i = j;
    }
  }

  function drawBarcode(ctx, text, x, y, width, height) {
    const modules = code128Modules(text);
    const quiet = 10;
    const total = modules.length + quiet * 2;
    const moduleW = width / total;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "#000000";
    let i = 0;
    while (i < modules.length) {
      if (!modules[i]) { i++; continue; }
      let j = i + 1;
      while (j < modules.length && modules[j]) j++;
      ctx.fillRect(x + (quiet + i) * moduleW, y, (j - i) * moduleW, height);
      i = j;
    }
  }

  function fitText(ctx, text, maxWidth, startSize, minSize, weight, family) {
    let size = startSize;
    ctx.font = weight + " " + size + "px " + family;
    while (size > minSize && ctx.measureText(text).width > maxWidth) {
      size -= 2;
      ctx.font = weight + " " + size + "px " + family;
    }
    return size;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawTicket(canvas) {
    const W = 1500;
    const H = 900;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);

    const pad = 26;
    const x = pad;
    const y = pad;
    const w = W - pad * 2;
    const h = H - pad * 2;
    const stubW = 210;
    const split = x + w - stubW;

    const holo = ctx.createLinearGradient(x, y, x + w, y + h);
    holo.addColorStop(0, "#c4b5fd");
    holo.addColorStop(.16, "#67e8f9");
    holo.addColorStop(.34, "#fde68a");
    holo.addColorStop(.5, "#f0abfc");
    holo.addColorStop(.68, "#7dd3fc");
    holo.addColorStop(.84, "#e5a93b");
    holo.addColorStop(1, "#a78bfa");
    roundRect(ctx, x, y, w, h, 34);
    ctx.fillStyle = holo;
    ctx.fill();

    roundRect(ctx, x + 16, y + 16, w - 32, h - 32, 22);
    ctx.fillStyle = "#050505";
    ctx.fill();

    // Eclipse ring.
    const ex = x + 118;
    const ey = y + 128;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, 46, 0, Math.PI * 2);
    ctx.fillStyle = "#000000";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#e5a93b";
    ctx.shadowColor = "rgba(229,169,59,.9)";
    ctx.shadowBlur = 22;
    ctx.stroke();
    ctx.restore();

    // Sound waves.
    ctx.save();
    ctx.strokeStyle = "#e5a93b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const px = x + 190 + i * 8.2;
      const py = ey + Math.sin(i / 5) * 16 + Math.sin(i / 2.4) * 5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = "#f0d48a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const px = x + 190 + i * 8.2;
      const py = ey + 8 + Math.sin(i / 6 + 1) * 10;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Palm silhouettes.
    function palm(px, base, scale) {
      ctx.save();
      ctx.translate(px, base);
      ctx.scale(scale, scale);
      ctx.strokeStyle = "#c9a24a";
      ctx.fillStyle = "#c9a24a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(4, -28, 0, -52);
      ctx.stroke();
      [[-28, -40], [-16, -62], [0, -70], [18, -60], [30, -40]].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.moveTo(0, -52);
        ctx.quadraticCurveTo(tx * .45, ty + 8, tx, ty);
        ctx.quadraticCurveTo(tx * .5, ty + 16, 0, -48);
        ctx.fill();
      });
      ctx.restore();
    }
    palm(split - 210, y + h - 250, .9);
    palm(split - 140, y + h - 246, 1.15);
    palm(split - 70, y + h - 252, .8);

    const serif = '"Space Grotesk", Georgia, serif';
    const sans = 'Inter, Arial, sans-serif';
    const left = x + 56;
    const maxText = split - left - 36;

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f0d48a";
    fitText(ctx, "FLORIDA MUZIK · VOICE OF THE YEAR", maxText, 40, 24, "600", sans);
    ctx.fillText("FLORIDA MUZIK · VOICE OF THE YEAR", left, y + 230);

    ctx.fillStyle = "#e5a93b";
    ctx.font = "700 78px " + serif;
    ctx.fillText("ADMIT ONE", left, y + 320);

    const rows = [
      ["NAME", ticketState.name],
      ["NOMINEE", ticketState.nominee],
      ["TICKET", ticketState.number],
      ["DATE", "TBA"]
    ];
    let rowY = y + 380;
    rows.forEach(([label, value]) => {
      ctx.fillStyle = "#c8b48a";
      ctx.font = "600 22px " + sans;
      ctx.fillText(label, left, rowY);
      ctx.fillStyle = "#f7edd4";
      fitText(ctx, value, maxText, 40, 24, "600", serif);
      ctx.fillText(value, left + 150, rowY);
      rowY += 52;
    });

    // Barcode panel along the bottom of the main area.
    const panelX = left;
    const panelY = y + h - 168;
    const panelW = split - left - 28;
    const panelH = 132;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, panelX, panelY, panelW, panelH, 8);
    ctx.fill();
    drawBarcode(ctx, ticketState.number, panelX + 16, panelY + 12, panelW - 32, 78);
    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.font = "600 28px ui-monospace, Consolas, monospace";
    ctx.fillText(ticketState.number, panelX + panelW / 2, panelY + 118);
    ctx.textAlign = "left";

    // Perforation and stub.
    ctx.save();
    ctx.strokeStyle = "#e5a93b";
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 11]);
    ctx.beginPath();
    ctx.moveTo(split, y + 36);
    ctx.lineTo(split, y + h - 36);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(split, y + 8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(split, y + h - 8, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(split + stubW / 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillStyle = "#e5a93b";
    ctx.font = "700 52px " + serif;
    ctx.fillText("ADMIT ONE", 0, -8);
    ctx.fillStyle = "#f0d48a";
    fitText(ctx, ticketState.number, h - 160, 28, 18, "600", sans);
    ctx.fillText(ticketState.number, 0, 36);
    ctx.restore();
  }

  const downloadBtn = document.getElementById("downloadTicket");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      const canvas = document.createElement("canvas");
      const finish = () => {
        drawTicket(canvas);
        canvas.toBlob(blob => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "VOY-ticket-" + ticketState.number + ".png";
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        }, "image/png");
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(finish).catch(finish);
      else finish();
    });
  }
})();
