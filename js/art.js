/* صورة المنتج
   - إذا للمنتج صورة (image) تُعرض مباشرة
   - وإلا يظهر بديل هادئ بلون القسم وأيقونته، لين ترفع صورة المنتج */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.productArt = function (p, opts = {}) {
    if (p.image) {
      const eager = opts.eager ? 'fetchpriority="high"' : 'loading="lazy"';
      return `<img src="${esc(p.image)}" alt="${esc(p.name)}" ${eager} decoding="async">`;
    }
    const c = window.CATEGORIES.find(x => x.id === p.cats[0]) || {};
    const icon = (window.ICONS || {})[c.icon] || "";
    return `<div class="ph" style="--tone:${c.tone || "#f4ece1"}" role="img" aria-label="${esc(p.name)}">
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></div>`;
  };
})();
