/* صور المنتجات
   - photos: صور حقيقية بنسختين (600 و 1200) مع srcset ليحمّل الجوال النسخة الخفيفة
   - image: مسار صورة واحدة (للتوافق)
   - بدون صور: بديل هادئ بلون القسم وأيقونته */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BASE = "images/products/";

  window.photoImg = function (name, alt, opts = {}) {
    const sizes = opts.sizes || "(min-width: 1040px) 280px, (min-width: 640px) 32vw, 46vw";
    const load = opts.eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<img src="${BASE}${name}-sm.webp" srcset="${BASE}${name}-sm.webp 600w, ${BASE}${name}.webp 1200w" sizes="${sizes}" alt="${esc(alt)}" ${load} decoding="async">`;
  };

  window.productArt = function (p, opts = {}) {
    if (p.photos && p.photos.length) return photoImg(p.photos[0], p.name, opts);
    if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" ${opts.eager ? "" : 'loading="lazy"'} decoding="async">`;
    const c = window.CATEGORIES.find(x => x.id === p.cats[0]) || {};
    const icon = (window.ICONS || {})[c.icon] || "";
    return `<div class="ph" style="--tone:${c.tone || "#f4ece1"}" role="img" aria-label="${esc(p.name)}">
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></div>`;
  };

  /* معرض صور قابل للسحب (scroll-snap) مع نقاط */
  window.productGallery = function (p) {
    const list = p.photos && p.photos.length ? p.photos : null;
    if (!list || list.length < 2) return `<div class="gallery">${productArt(p, { eager: true, sizes: "(min-width: 960px) 560px, 100vw" })}</div>`;
    return `<div class="gallery" data-gallery>
      <div class="slides">${list.map((n, i) => `<div class="slide">${photoImg(n, `${p.name} — صورة ${i + 1}`, { eager: i === 0, sizes: "(min-width: 960px) 560px, 100vw" })}</div>`).join("")}</div>
      <div class="dots glass" role="tablist">${list.map((_, i) => `<button type="button" role="tab" aria-label="صورة ${i + 1}" ${i === 0 ? 'aria-selected="true"' : ""} data-i="${i}"></button>`).join("")}</div>
    </div>`;
  };
})();
