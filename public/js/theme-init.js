// Apply stored theme preference early to prevent flash of unstyled content.
(() => {
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
})();
