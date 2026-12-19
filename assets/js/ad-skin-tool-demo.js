document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-product-demo]").forEach((playlist) => {
    const frame = playlist.querySelector("[data-demo-frame]");
    const title = playlist.querySelector("[data-demo-title]");
    const watch = playlist.querySelector("[data-demo-watch]");
    const options = Array.from(playlist.querySelectorAll("a[data-demo-video]"));

    if (!frame || !title || !watch) return;

    options.forEach((option) => {
      option.addEventListener("click", (event) => {
        // Preserve normal link behavior for modified clicks and when scripting is unavailable.
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || !/^[A-Za-z0-9_-]{11}$/.test(option.dataset.demoVideo)) {
          return;
        }

        event.preventDefault();

        // Selecting the current part must not restart the video.
        if (option.getAttribute("aria-current") === "true") return;

        options.forEach((item) => item.removeAttribute("aria-current"));
        option.setAttribute("aria-current", "true");

        title.textContent = option.dataset.demoHeading;
        frame.title = `AD Skin Tool: ${option.dataset.demoHeading}`;
        watch.href = option.href;
        watch.textContent = option.dataset.demoWatchLabel;
        frame.src = `https://www.youtube-nocookie.com/embed/${option.dataset.demoVideo}`;

        if (title.getBoundingClientRect().top < 0) {
          title.scrollIntoView({ block: "start" });
        }
      });
    });
  });
});
