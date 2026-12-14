export const entryKey = "portfolio-entered";

// Run before the browser parses the homepage. A stalled bundle must not leave
// the server-rendered intro covering the site indefinitely.
export const prepareIntro = `(() => {
  if (location.pathname !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try { if (sessionStorage.getItem("${entryKey}") === "yes") return; } catch {}
  const root = document.documentElement;
  root.setAttribute("data-intro", "");
  setTimeout(() => root.removeAttribute("data-intro"), 5000);
})();`;
