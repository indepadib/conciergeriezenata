(() => {
  const labels = new Set(["studio-terrasse", "terrasse-vue-mer", "les-arenes-862"]);
  const sources = new Set(["facebook", "instagram", "tiktok", "youtube", "google", "site"]);
  const sourceParam = new URLSearchParams(location.search).get("utm_source");
  const source = sources.has(sourceParam) ? sourceParam : sourceParam ? "autre" : "non-tague";
  document.querySelectorAll("[data-stay-click]").forEach(link => {
    const logement = link.dataset.stayClick;
    if (!labels.has(logement)) return;
    link.addEventListener("click", () => {
      try {
        void fetch("/.netlify/functions/stay-outbound", {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify({ logement, source }),
          keepalive: true,
          credentials: "omit",
          referrerPolicy: "no-referrer"
        }).catch(() => {});
      } catch {}
      // The direct link remains usable with JavaScript off or when the metric fails.
    });
  });
})();
