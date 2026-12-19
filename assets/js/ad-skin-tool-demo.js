document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-product-demo]").forEach((playlist) => {
    const frame = playlist.querySelector("[data-demo-frame]");
    const title = playlist.querySelector("[data-demo-title]");
    const options = Array.from(playlist.querySelectorAll("button[data-demo-video]"));

    if (!frame || !title) return;

    options.forEach((option) => {
      option.addEventListener("click", () => {
        if (option.disabled || !/^[A-Za-z0-9_-]{11}$/.test(option.dataset.demoVideo)) return;

        // Selecting the current part must not restart the video.
        if (option.getAttribute("aria-pressed") === "true") return;

        options.forEach((item) => item.setAttribute("aria-pressed", "false"));
        option.setAttribute("aria-pressed", "true");

        title.textContent = option.dataset.demoHeading;
        frame.title = `AD Skin Tool: ${option.dataset.demoHeading}`;
        frame.src = `https://www.youtube-nocookie.com/embed/${option.dataset.demoVideo}`;

        if (title.getBoundingClientRect().top < 0) {
          title.scrollIntoView({ block: "start" });
        }
      });
    });
  });
});
