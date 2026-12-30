// Load the web fonts without blocking the first paint. A stylesheet added by
// script never holds up rendering, so the page shows at once in fallback fonts
// and switches over when the fonts arrive (or keeps the fallbacks if they don't).
(function () {
  var l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;700;800&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=B612+Mono:wght@400;700&display=swap";
  document.head.appendChild(l);
})();
