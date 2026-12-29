(() => {
  "use strict";
  const status = document.getElementById("shareStatus");

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (_) { /* Try the fallback below. */ }
    }
    const previous = document.activeElement;
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) {}
    area.remove();
    if (previous && previous.focus) previous.focus({ preventScroll: true });
    return copied;
  }

  document.querySelectorAll(".copy-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const target = button.dataset.copyTarget && document.getElementById(button.dataset.copyTarget);
      const value = target ? target.value : button.dataset.copy;
      const copied = await copyText(value);
      if (status) {
        status.textContent = copied
          ? (target ? "Embed code copied." : "Link copied: " + value)
          : "Couldn't copy automatically. Select the link or embed code and copy it manually.";
      }
      if (!copied && target) {
        target.focus();
        target.select();
      }
    });
  });

  const nativeShare = document.getElementById("nativeShare");
  if (nativeShare && typeof navigator.share === "function") {
    nativeShare.hidden = false;
    nativeShare.addEventListener("click", async () => {
      try {
        await navigator.share({ title: nativeShare.dataset.title, url: nativeShare.dataset.url });
      } catch (error) {
        if (error && error.name !== "AbortError" && status) {
          status.textContent = "Couldn't open sharing. Use one of the links above.";
        }
      }
    });
  }
})();
