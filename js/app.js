(function () {
  "use strict";
  const S = window.STORE, CATS = window.CATEGORIES, PRODUCTS = window.PRODUCTS, SIZES = window.SIZES;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  const fmt = n => Number(n).toLocaleString("en-US");
  const money = n => `<span class="num">${fmt(n)}</span> <small>${S.currency}</small>`;
  const moneyTxt = n => `${fmt(n)} ${S.currency}`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = id => PRODUCTS.find(p => p.id === +id);
  const cat = id => CATS.find(c => c.id === id);
  const hasSizes = p => !p.cats.includes("addons");
  const catCount = id => PRODUCTS.filter(p => p.cats.includes(id)).length;
  const liveCats = () => CATS.filter(c => catCount(c.id));
  const catPhoto = id => (PRODUCTS.find(p => p.cats.includes(id) && p.photos) || {}).photos?.[0];
  const cutoff = S.sameDayCutoffHour > 12 ? `${S.sameDayCutoffHour - 12} م` : `${S.sameDayCutoffHour} ص`;

  /* أيقونات خطية موحّدة (Lucide + رسومات مخصّصة) — Font Awesome لشعارات التطبيقات فقط */
  const fa = (name, extra = "") => `<svg class="ic ${extra}" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[name] || ""}</svg>`;
  const fab = name => `<i class="fa-brands ${name}" aria-hidden="true"></i>`;
  const PAY_ICONS = { cod: "cash", transfer: "bank", link: "card" };

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("hoor:" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("hoor:" + k, JSON.stringify(v)); } catch { } }
  };
  let cart = store.get("cart", []);
  let favs = store.get("favs", []);
  let draft = store.get("checkout", {});

  const lineUnit = l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return p ? p.price + (sz ? sz.add : 0) : 0; };
  const subtotal = () => cart.reduce((t, l) => t + lineUnit(l) * l.qty, 0);
  const delivery = () => (subtotal() >= S.freeDeliveryOver || !cart.length) ? 0 : S.deliveryFee;
  const cartCount = () => cart.reduce((t, l) => t + l.qty, 0);
  const saveCart = () => { cart = cart.filter(l => byId(l.id)); store.set("cart", cart); updateBadges(true); };

  function addToCart(id, opts = {}) {
    const key = `${id}|${opts.size || ""}`;
    const ex = cart.find(l => l.key === key);
    if (ex) ex.qty = Math.min(20, ex.qty + (opts.qty || 1));
    else cart.push({ key, id: +id, size: opts.size || null, qty: opts.qty || 1 });
    if (opts.note !== undefined) { draft.note = opts.note; store.set("checkout", draft); }
    saveCart();
  }

  function updateBadges(pop) {
    const n = cartCount();
    $$("[data-cart-count]").forEach(b => { b.textContent = n; b.hidden = !n; if (pop && n) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } });
    $$("[data-fav-count]").forEach(b => { b.textContent = favs.length; b.hidden = !favs.length; });
  }

  const haptic = () => { try { navigator.vibrate && navigator.vibrate(8); } catch { } };

  let toastT;
  function toast(msg, link, warn) {
    const t = $("#toast");
    t.innerHTML = `<span class="ok ${warn ? "warn" : ""}">${fa(warn ? "alert" : "check")}</span><span>${msg}</span>${link ? `<a href="${link[1]}">${link[0]}</a>` : ""}`;
    t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2800);
  }

  /* ---------------- components ---------------- */
  function cardHTML(p) {
    const fav = favs.includes(p.id);
    const sale = p.oldPrice ? Math.round(100 - p.price / p.oldPrice * 100) : 0;
    return `<article class="card">
      <div class="media">
        <a href="#/p/${p.id}" aria-label="${esc(p.name)}">${productArt(p)}</a>
        ${p.badge ? `<span class="tag glass">${esc(p.badge)}</span>` : sale ? `<span class="tag sale">خصم ${sale}%</span>` : ""}
        <button class="fav-btn glass ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="المفضلة" aria-pressed="${fav}">${fa("heart")}</button>
        <button class="add-btn glass" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${fa("plus")}</button>
      </div>
      <a href="#/p/${p.id}" class="info">
        <span class="cat">${esc(cat(p.cats[0]).name)}</span>
        <h3>${esc(p.name)}</h3>
        <span class="price">${money(p.price)}${p.oldPrice ? `<span class="old num">${fmt(p.oldPrice)}</span>` : ""}</span>
      </a></article>`;
  }

  const emptyHTML = (icon, title, text, cta) => `<div class="empty"><div class="bubble">${fa(icon)}</div><h3>${title}</h3><p>${text}</p>${cta || ""}</div>`;
  const gridHTML = list => list.length ? `<div class="grid">${list.map(cardHTML).join("")}</div>` :
    emptyHTML("search", "ما لقينا نتائج", "جرّب كلمة ثانية أو تصفّح الأقسام", `<a class="btn secondary" href="#/categories">تصفّح الأقسام</a>`);

  const sectionHead = (title, sub, link) =>
    `<div class="section-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${link ? `<a class="link" href="${link}">عرض الكل ${fa("chev-left")}</a>` : ""}</div>`;

  /* لكل قسم صورة مفرّغة مختلفة قدر الإمكان */
  const catCutouts = () => {
    const used = new Set(), out = {};
    liveCats().forEach(c => {
      const list = PRODUCTS.filter(p => p.cats.includes(c.id) && p.cutout);
      const pick = list.find(p => !used.has(p.cutout)) || list[0];
      if (pick) { out[c.id] = pick.cutout; used.add(pick.cutout); }
    });
    return out;
  };
  const catCardsHTML = () => {
    const cuts = catCutouts();
    return `<div class="cat-rail">${liveCats().map(c => `<a class="cat-card" href="#/c/${c.id}" style="--tone:${c.tone}">
      <span class="cc-text"><b>${c.name}</b><span>${catCount(c.id)} منتج ${fa("chev-left")}</span></span>
      ${cuts[c.id] ? `<img src="images/cutouts/${cuts[c.id]}.webp" alt="" loading="lazy" decoding="async">` : `<span class="cc-ic">${fa(c.icon)}</span>`}
    </a>`).join("")}</div>`;
  };
  const occasionsHTML = () => `<div class="occasions">${liveCats().map(c => `<a class="occ" href="#/c/${c.id}"><span class="tile" style="background:${c.tone}">${fa(c.icon)}</span>${c.name}</a>`).join("")}</div>`;

  /* ---------------- pages ---------------- */
  const pages = {
    home() {
      let best = PRODUCTS.filter(p => p.badge || p.oldPrice).slice(0, 8);
      if (best.length < 4) best = PRODUCTS.slice(0, 8);
      return `
      <section class="hero wrap"><div class="hero-card">
        <div class="hero-text">
          <span class="eyebrow glass">${fa("truck")} توصيل في نفس اليوم</span>
          <h1>ورد طازج<br><span class="grad-text">يحكي عنك</span></h1>
          <p>بوكيهات وفازات وصناديق ورد منسّقة يدوياً، مع كرت إهداء مجاني وتوصيل لين باب البيت.</p>
          <div class="hero-ctas">
            <a href="#/c/bouquets" class="btn primary">تسوّق الآن ${fa("arrow-left")}</a>
            <a href="#/categories" class="btn glassy">المناسبات</a>
          </div>
        </div>
        <div class="stage" aria-hidden="true">
          <span class="halo"></span><span class="floor"></span>
          <img class="c c1" src="images/cutouts/vase-pink.webp" alt="" fetchpriority="high">
          <img class="c c3" src="images/cutouts/vase-bushra.webp" alt="" fetchpriority="high">
          <img class="c c2" src="images/cutouts/bouquet-red.webp" alt="" fetchpriority="high">
          <span class="float-chip glass fc1"><span class="ico">${fa("truck")}</span><span><b>توصيل اليوم</b><small>قبل ${cutoff}</small></span></span>
          <span class="float-chip glass fc2"><span class="ico">${fa("sprout")}</span><span><b>طازج يومياً</b><small>تنسيق يدوي</small></span></span>
        </div>
      </div></section>

      <div class="wrap"><div class="features">
        ${[["truck", "توصيل سريع", `نفس اليوم قبل ${cutoff}`], ["sprout", "ورد طازج", "يوصلنا يومياً"], ["mail", "كرت إهداء مجاني", "اكتب رسالتك"], ["calendar", "حدّد الموعد", "اليوم والساعة"]]
          .map(([i, b, s]) => `<div class="feature glass"><span class="ico">${fa(i)}</span><p style="margin:0"><b>${b}</b><span>${s}</span></p></div>`).join("")}
      </div></div>

      <section class="section wrap reveal">${sectionHead("تسوّق حسب المناسبة", "لكل مناسبة وردها", "#/categories")}${catCardsHTML()}</section>

      <section class="section wrap reveal">${sectionHead("الأكثر طلباً", "اختيارات عملائنا المفضلة", "#/c/all")}
        <div class="rail">${best.map(cardHTML).join("")}</div></section>

      <section class="wrap reveal"><div class="promo">
        <span class="eyebrow">${fa("heart")} الفالنتاين</span>
        <h3>احجز هديتك من الحين</h3>
        <p>اختر يوم التوصيل ووقته، ونوصلها في اللحظة اللي تبيها بالضبط.</p>
        <a href="#/c/valentine" class="btn">تسوّق الفالنتاين ${fa("arrow-left")}</a>
      </div></section>

      ${["vases", "bouquets", "newborn", "birthday", "boxes"].filter(id => catCount(id) >= 2).map(id => {
        const c = cat(id);
        return `<section class="section wrap reveal">${sectionHead(c.name, c.desc, `#/c/${id}`)}
          <div class="rail">${PRODUCTS.filter(p => p.cats.includes(id)).map(cardHTML).join("")}</div></section>`;
      }).join("")}

      ${catCount("addons") ? `<section class="section wrap reveal">${sectionHead("كمّل هديتك", "إضافات تخلي الهدية أحلى", "#/c/addons")}
        <div class="rail">${PRODUCTS.filter(p => p.cats[0] === "addons").map(cardHTML).join("")}</div></section>` : ""}`;
    },

    categories() {
      return `<div class="wrap"><div class="page-head"><h1>الأقسام</h1><p>اختر القسم أو المناسبة</p></div>
        <div class="cat-grid">
          <a class="cat-tile dark" href="#/c/all"><span class="ico">${fa("sparkles")}</span><div><b>كل المنتجات</b><span>${PRODUCTS.length} منتج</span></div></a>
          ${CATS.map(c => { const ph = catPhoto(c.id), n = catCount(c.id);
            return `<a class="cat-tile ${ph ? "photo" : "soon"}" href="#/c/${c.id}" style="background:${c.tone}">${ph ? photoImg(ph, "", { sizes: "(min-width: 960px) 280px, 46vw" }) : ""}<span class="ico">${fa(c.icon)}</span><div><b>${c.name}</b><span>${n ? n + " منتج" : "قريباً"}</span></div></a>`; }).join("")}
        </div></div>`;
    },

    category(id, q) {
      const c = id === "all" ? { name: "كل المنتجات", desc: "تشكيلتنا الكاملة من الورود والهدايا" } : cat(id);
      if (!c) return pages.notfound();
      const sort = q.get("sort") || "def";
      let list = id === "all" ? [...PRODUCTS] : PRODUCTS.filter(p => p.cats.includes(id));
      if (sort === "low") list.sort((a, b) => a.price - b.price);
      if (sort === "high") list.sort((a, b) => b.price - a.price);
      return `<div class="wrap">
        <div class="page-head"><nav class="crumbs"><a href="#/">الرئيسية</a>${fa("chev-left")}<a href="#/categories">الأقسام</a></nav>
          <h1>${c.name}</h1><p>${c.desc}</p></div>
        <div class="chips">${[{ id: "all", name: "الكل", icon: "sparkles" }, ...liveCats()].map(x => `<a class="chip ${x.id === id ? "active" : ""}" href="#/c/${x.id}">${fa(x.icon)}${x.name}</a>`).join("")}</div>
        <div class="toolbar"><span class="count">${list.length} منتج</span>
          <label class="select-wrap"><span class="sr-only">ترتيب</span>${fa("chev-down")}
          <select class="select" id="sortSel">
            <option value="def" ${sort === "def" ? "selected" : ""}>المميّز</option>
            <option value="low" ${sort === "low" ? "selected" : ""}>السعر: الأقل</option>
            <option value="high" ${sort === "high" ? "selected" : ""}>السعر: الأعلى</option>
          </select></label></div>
        ${list.length ? gridHTML(list) : emptyHTML(c.icon || "flower", "قريباً", "نجهّز تنسيقات هذا القسم، تابعنا قريباً", `<a class="btn secondary" href="#/c/all">تصفّح كل المنتجات</a>`)}</div>`;
    },

    product(id) {
      const p = byId(id);
      if (!p) return pages.notfound();
      const c = cat(p.cats[0]);
      const addons = PRODUCTS.filter(x => x.cats[0] === "addons" && x.id !== p.id);
      const related = PRODUCTS.filter(x => x.id !== p.id && x.cats.some(k => p.cats.includes(k))).slice(0, 8);
      const fav = favs.includes(p.id);
      const flower = hasSizes(p);
      const stepper = `<div class="stepper" data-qty><button type="button" data-d="1" aria-label="زيادة">${fa("plus")}</button><span>1</span><button type="button" data-d="-1" aria-label="إنقاص">${fa("minus")}</button></div>`;
      return `<div class="wrap">
        <div class="pdp">
          <div class="pdp-media">
            ${productGallery(p)}
            ${p.badge ? `<span class="tag glass">${esc(p.badge)}</span>` : ""}
            <button class="fav-btn glass ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="المفضلة" aria-pressed="${fav}">${fa("heart")}</button>
          </div>
          <form class="pdp-info" id="pdpForm">
            <a class="cat" href="#/c/${c.id}">${fa(c.icon)} ${c.name}</a>
            <h1>${esc(p.name)}</h1>
            <div class="price" id="pdpPrice">${money(p.price)}${p.oldPrice ? `<span class="old num">${fmt(p.oldPrice)}</span>` : ""}</div>
            <p class="desc">${esc(p.desc)}</p>

            ${flower ? `<div class="opt"><div class="opt-label">الحجم <span>يزيد عدد الورد مع الحجم</span></div>
              <div class="segmented">${SIZES.map((s, i) => `<label><input type="radio" name="size" value="${s.id}" ${i === 0 ? "checked" : ""}><span class="seg">${s.label}<small>${s.add ? "+" + s.add + " " + S.currency : "أساسي"}</small></span></label>`).join("")}</div></div>

            ${addons.length ? `<div class="opt"><div class="opt-label">أضف لهديتك <span>اختياري</span></div>
              <div class="list">${addons.map(a => `<label class="row addon"><span class="thumb">${productArt(a)}</span><span class="n">${esc(a.name)}<small>+${a.price} ${S.currency}</small></span><span class="check"><input type="checkbox" name="addon" value="${a.id}"><span>${fa("check")}</span></span></label>`).join("")}</div></div>` : ""}` : ""}

            <div class="opt"><div class="opt-label">كرت الإهداء <span>مجاناً</span></div>
              <div class="fields"><div class="field"><label for="note">رسالتك</label>
              <textarea class="input" id="note" name="note" maxlength="200" placeholder="كل عام وأنتِ بخير يا أغلى الناس">${esc(draft.note || "")}</textarea></div>
              <div class="counter"><span id="noteCount">${(draft.note || "").length}</span>/200</div></div></div>

            <div class="buy-row">${stepper}<button class="btn primary" type="submit">${fa("bag")} أضف للسلة · <span data-total class="num">${fmt(p.price)}</span> ${S.currency}</button></div>

            <div class="list perks">
              <div class="row"><span class="ico">${fa("truck")}</span><span>توصيل في نفس اليوم للطلبات قبل ${cutoff}</span></div>
              <div class="row"><span class="ico">${fa("sprout")}</span><span>ورد طبيعي طازج — التنسيق قد يختلف قليلاً حسب الموسم</span></div>
              <div class="row"><span class="ico">${fa("gift")}</span><span>توصيل مجاني للطلبات فوق ${S.freeDeliveryOver} ${S.currency}</span></div>
            </div>

            <div class="cta-bar glass">${stepper}<button class="btn primary" type="submit">أضف للسلة · <span data-total class="num">${fmt(p.price)}</span> ${S.currency}</button></div>
          </form>
        </div>
        ${related.length ? `<section class="section reveal">${sectionHead("قد يعجبك أيضاً")}<div class="rail">${related.map(cardHTML).join("")}</div></section>` : ""}
      </div>`;
    },

    cart() {
      if (!cart.length) return `<div class="wrap">${emptyHTML("bag", "سلتك فاضية", "أضف ورد يفرّح أحد تحبه", `<a class="btn primary" href="#/">ابدأ التسوق</a>`)}</div>`;
      const sub = subtotal(), del = delivery(), left = Math.max(0, S.freeDeliveryOver - sub);
      return `<div class="wrap"><div class="page-head"><h1>السلة</h1><p>${cartCount()} منتجات</p></div>
        <div class="cart-layout">
          <div class="list">${cart.map(l => {
            const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size);
            return `<div class="line"><a href="#/p/${p.id}" class="thumb">${productArt(p)}</a>
              <div class="line-info"><h4>${esc(p.name)}</h4>
                <div class="meta">${sz ? "الحجم: " + sz.label : esc(cat(p.cats[0]).name)}</div>
                <div class="price">${money(lineUnit(l) * l.qty)}</div>
                <div class="line-foot"><div class="stepper sm" data-line="${esc(l.key)}"><button type="button" data-d="1" aria-label="زيادة">${fa("plus")}</button><span>${l.qty}</span><button type="button" data-d="-1" aria-label="إنقاص">${fa(l.qty === 1 ? "trash" : "minus")}</button></div></div>
              </div></div>`;
          }).join("")}</div>
          <aside class="summary glass"><h3>ملخص الطلب</h3>
            <div class="progress">${left ? `باقي <b class="num">${moneyTxt(left)}</b> وتحصل على توصيل مجاني` : `${fa("check-circle")} حصلت على توصيل مجاني`}<div class="bar"><i style="width:${Math.min(100, sub / S.freeDeliveryOver * 100)}%"></i></div></div>
            <div class="sum-row"><span>المجموع</span><span>${money(sub)}</span></div>
            <div class="sum-row"><span>التوصيل</span><span>${del ? money(del) : "مجاني"}</span></div>
            <div class="sum-row total"><span>الإجمالي</span><span>${money(sub + del)}</span></div>
            <a href="#/checkout" class="btn primary block" style="margin-top:var(--s5)">إتمام الطلب ${fa("arrow-left")}</a>
            <a href="#/" class="btn secondary block" style="margin-top:var(--s2)">متابعة التسوق</a>
          </aside></div></div>`;
    },

    checkout() {
      if (!cart.length) { location.replace("#/cart"); return ""; }
      const now = new Date();
      const startOffset = now.getHours() >= S.sameDayCutoffHour ? 1 : 0;
      const days = Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + startOffset); return d; });
      const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dfmt = (d, o) => d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", o);
      const dayLabel = (d, i) => i + startOffset === 0 ? "اليوم" : i + startOffset === 1 ? "بكرة" : dfmt(d, { weekday: "short" });
      const d = draft;
      const dateOk = days.some(x => iso(x) === d.date);
      const sub = subtotal(), del = delivery();
      const field = (id, label, opts = {}) => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" name="${id}" value="${esc(d[id])}" ${opts.attrs || ""}></div>`;
      return `<div class="wrap"><div class="page-head"><nav class="crumbs"><a href="#/cart">السلة</a>${fa("chev-left")}<span>إتمام الطلب</span></nav><h1>إتمام الطلب</h1></div>
        <form class="cart-layout" id="checkoutForm" novalidate>
          <div class="steps">
            <div class="step-title"><b>1</b>بياناتك</div>
            <div class="fields fgrid2">
              ${field("sName", "اسمك", { attrs: 'autocomplete="name" required' })}
              ${field("sPhone", "رقم الجوال", { attrs: 'inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" required' })}
            </div>

            <div class="step-title"><b>2</b>المستلم والعنوان</div>
            <div class="list"><label class="row"><span class="ico">${fa("user")}</span>الهدية لي أنا<input type="checkbox" class="toggle" name="self" id="selfChk" ${d.self ? "checked" : ""}></label></div>
            <div class="fields fgrid2" id="recipBox" ${d.self ? "hidden" : ""}>
              ${field("rName", "اسم المستلم")}
              ${field("rPhone", "جوال المستلم", { attrs: 'inputmode="tel" placeholder="05xxxxxxxx"' })}
            </div>
            <div class="fields">
              <div class="fgrid2">
                <div class="field"><label for="city">المدينة</label><select class="input" id="city" name="city">${S.cities.map(c => `<option ${d.city === c ? "selected" : ""}>${c}</option>`).join("")}</select><span class="trail">${fa("chev-down")}</span></div>
                ${field("district", "الحي", { attrs: "required" })}
              </div>
              ${field("address", "العنوان أو رابط الموقع (اختياري)", { attrs: 'placeholder="اسم الشارع أو رابط قوقل ماب"' })}
            </div>

            <div class="step-title"><b>3</b>موعد التوصيل</div>
            <div class="dates" role="radiogroup" aria-label="يوم التوصيل">${days.map((x, i) => `<label><input type="radio" name="date" value="${iso(x)}" ${(dateOk ? d.date === iso(x) : i === 0) ? "checked" : ""}><span class="d">${dayLabel(x, i)}<b>${x.getDate()}</b>${dfmt(x, { month: "short" })}</span></label>`).join("")}</div>
            <div class="segmented slots compact" role="radiogroup" aria-label="وقت التوصيل">${S.timeSlots.map((t, i) => `<label><input type="radio" name="slot" value="${t}" ${(d.slot ? d.slot === t : i === 0) ? "checked" : ""}><span class="seg">${t}</span></label>`).join("")}</div>

            <div class="step-title"><b>4</b>كرت الإهداء</div>
            <div class="fields"><div class="field"><label for="ckNote">الرسالة</label><textarea class="input" name="note" id="ckNote" maxlength="200" placeholder="اكتب رسالتك هنا…">${esc(d.note)}</textarea></div></div>
            <div class="list"><label class="row"><span class="ico">${fa("eye-off")}</span>إخفاء اسمي عن المستلم<input type="checkbox" class="toggle" name="anon" ${d.anon ? "checked" : ""}></label></div>

            <div class="step-title"><b>5</b>طريقة الدفع</div>
            <div class="list">${S.paymentMethods.map((m, i) => `<label class="row radio-row"><input type="radio" name="pay" value="${m.id}" ${(d.pay ? d.pay === m.id : i === 0) ? "checked" : ""}><span class="ico">${fa(PAY_ICONS[m.id] || "card")}</span><span class="n">${m.label}<small>${m.hint}</small></span><span class="rd"></span></label>`).join("")}</div>
            <div class="fields">${field("notes", "ملاحظات إضافية (اختياري)")}</div>
          </div>

          <aside class="summary glass"><h3>طلبك</h3>
            ${cart.map(l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return `<div class="sum-row"><span>${esc(p.name)}${sz && sz.add ? ` (${sz.label})` : ""} × ${l.qty}</span><span>${money(lineUnit(l) * l.qty)}</span></div>`; }).join("")}
            <div class="sum-row"><span>التوصيل</span><span>${del ? money(del) : "مجاني"}</span></div>
            <div class="sum-row total"><span>الإجمالي</span><span>${money(sub + del)}</span></div>
            <button class="btn wa block" type="submit" style="margin-top:var(--s5)">${fab("fa-whatsapp")} تأكيد الطلب عبر واتساب</button>
            <p class="list-foot" style="text-align:center">بنرسل لك تأكيد الطلب وتفاصيل الدفع على الواتساب</p>
          </aside>
        </form></div>`;
    },

    done(no) {
      return `<div class="wrap"><div class="done"><div class="ring">${fa("check")}</div>
        <h1>تم استلام طلبك</h1><p>شكراً لك! وصلتنا تفاصيل الطلب على الواتساب، وبنتواصل معك لتأكيد الدفع والتوصيل.</p>
        <div class="order-no glass">${fa("receipt")} رقم الطلب #${esc(no)}</div><br>
        <a class="btn primary" href="#/">العودة للمتجر</a></div></div>`;
    },

    search(q) {
      const term = (q.get("q") || "").trim();
      const norm = s => s.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ًٌٍَُِّْ]/g, "").toLowerCase();
      const n = norm(term);
      const res = term ? PRODUCTS.filter(p => norm(p.name + " " + p.desc + " " + p.cats.map(c => cat(c).name).join(" ")).includes(n)) : [];
      return `<div class="wrap search-page">
        <form class="search" id="searchForm2" role="search">${fa("search")}
          <input type="search" id="searchInput2" placeholder="ابحث عن بوكيه، فازة، هدية…" value="${esc(term)}" autocomplete="off" aria-label="بحث" enterkeyhint="search"></form>
        ${term ? `<p class="list-foot" style="padding:0 0 var(--s4)">${res.length} نتيجة لـ «${esc(term)}»</p>${gridHTML(res)}` :
          `<div class="opt-label">عمليات بحث شائعة</div><div class="suggest">${["جوري أحمر", "فازة", "بوكس", "عيد ميلاد", "تخرج", "شوكولاتة", "أوركيد", "بالون"].map(s => `<a class="chip" href="#/search?q=${encodeURIComponent(s)}">${s}</a>`).join("")}</div>
           <section class="section">${sectionHead("تصفّح الأقسام")}${occasionsHTML()}</section>`}
      </div>`;
    },

    fav() {
      const list = PRODUCTS.filter(p => favs.includes(p.id));
      return `<div class="wrap"><div class="page-head"><h1>المفضلة</h1><p>${list.length ? list.length + " منتج محفوظ" : "&nbsp;"}</p></div>
        ${list.length ? gridHTML(list) : emptyHTML("heart", "ما عندك مفضلة للحين", "اضغط على القلب في أي منتج عشان تحفظه هنا", `<a class="btn primary" href="#/">تصفّح المنتجات</a>`)}</div>`;
    },

    notfound() { return `<div class="wrap">${emptyHTML("compass", "الصفحة غير موجودة", "يمكن الرابط تغيّر أو انحذف", `<a class="btn primary" href="#/">الرئيسية</a>`)}</div>`; }
  };

  /* ---------------- router ---------------- */
  let io;
  function route() {
    const raw = location.hash.slice(1) || "/";
    const [path, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    let html, tab = "", catActive = "";
    document.body.classList.remove("has-cta");
    switch (parts[0]) {
      case undefined: html = pages.home(); tab = "home"; break;
      case "categories": html = pages.categories(); tab = "categories"; break;
      case "c": html = pages.category(parts[1], q); tab = "categories"; catActive = parts[1]; break;
      case "p": html = pages.product(parts[1]); if (byId(parts[1])) document.body.classList.add("has-cta"); break;
      case "cart": html = pages.cart(); tab = "cart"; break;
      case "checkout": html = pages.checkout(); tab = "cart"; break;
      case "done": html = pages.done(parts[1]); break;
      case "search": html = pages.search(q); tab = "search"; break;
      case "fav": html = pages.fav(); tab = "fav"; break;
      default: html = pages.notfound();
    }
    if (!html) return;
    app.innerHTML = `<div class="page">${html}</div>`;
    $$("#tabbar a").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
    $$("#catnav a").forEach(a => a.classList.toggle("active", a.dataset.cat === catActive));
    window.scrollTo(0, 0);
    closeDrawer();
    bindPage(parts[0], parts[1]);
    observeReveal();
    const titles = { p: byId(parts[1])?.name, c: parts[1] === "all" ? "كل المنتجات" : cat(parts[1])?.name, cart: "السلة", checkout: "إتمام الطلب", fav: "المفضلة", search: "البحث", categories: "الأقسام" };
    document.title = (titles[parts[0]] ? titles[parts[0]] + " | " : "") + S.name;
  }

  function observeReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  }

  function bindPage(kind, id) {
    if (kind === "c") $("#sortSel")?.addEventListener("change", e => { location.hash = `#/c/${id}?sort=${e.target.value}`; });

    if (kind === "search") {
      const inp = $("#searchInput2");
      if (!inp.value && matchMedia("(min-width: 960px)").matches === false) setTimeout(() => inp.focus(), 80);
      $("#searchForm2").addEventListener("submit", e => { e.preventDefault(); inp.blur(); location.hash = "#/search?q=" + encodeURIComponent(inp.value); });
    }

    if (kind === "p") {
      const p = byId(id); if (!p) return;
      const gal = $("[data-gallery]");
      if (gal) {
        const track = $(".slides", gal), dots = $$(".dots button", gal);
        const set = i => dots.forEach((d, j) => d.setAttribute("aria-selected", i === j));
        track.addEventListener("scroll", () => set(Math.round(Math.abs(track.scrollLeft) / track.clientWidth)), { passive: true });
        dots.forEach(d => d.addEventListener("click", () => track.scrollTo({ left: -d.dataset.i * track.clientWidth * (document.dir === "rtl" ? 1 : -1), behavior: "smooth" })));
      }
      const form = $("#pdpForm");
      let qty = 1;
      const refresh = () => {
        const sz = SIZES.find(s => s.id === form.size?.value);
        const base = p.price + (sz ? sz.add : 0);
        const adds = $$("input[name=addon]:checked", form).reduce((t, c) => t + byId(c.value).price, 0);
        $$("[data-qty] span", form).forEach(s => s.textContent = qty);
        $("#pdpPrice").innerHTML = money(base) + (p.oldPrice && (!sz || !sz.add) ? `<span class="old num">${fmt(p.oldPrice)}</span>` : "");
        $$("[data-total]", form).forEach(s => s.textContent = fmt(base * qty + adds));
      };
      form.addEventListener("change", () => { haptic(); refresh(); });
      $$("[data-qty] button", form).forEach(b => b.addEventListener("click", () => { qty = Math.max(1, Math.min(20, qty + +b.dataset.d)); haptic(); refresh(); }));
      const note = $("#note");
      note.addEventListener("input", () => { $("#noteCount").textContent = note.value.length; });
      form.addEventListener("submit", e => {
        e.preventDefault();
        addToCart(p.id, { size: hasSizes(p) ? form.size.value : null, qty, note: note.value.trim() });
        $$("input[name=addon]:checked", form).forEach(c => addToCart(c.value));
        haptic();
        toast("انضاف للسلة", ["عرض السلة", "#/cart"]);
      });
    }

    if (kind === "checkout") {
      const f = $("#checkoutForm"); if (!f) return;
      const persist = () => {
        draft = Object.fromEntries(new FormData(f).entries());
        draft.self = f.self.checked; draft.anon = f.anon.checked;
        store.set("checkout", draft);
      };
      f.addEventListener("input", e => { e.target.closest(".field")?.classList.remove("err"); persist(); });
      f.addEventListener("change", e => { if (e.target.id === "selfChk") $("#recipBox").hidden = e.target.checked; persist(); });
      f.addEventListener("submit", e => {
        e.preventDefault(); persist();
        const req = ["sName", "sPhone", "district"]; if (!f.self.checked) req.push("rName", "rPhone");
        let bad = null;
        req.forEach(n => {
          const el = f[n]; const v = el.value.trim();
          const ok = /Phone$/.test(n) ? /^05\d{8}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+?966)/, "0")) : v.length > 1;
          el.closest(".field").classList.toggle("err", !ok); if (!ok && !bad) bad = el;
        });
        if (bad) { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center", behavior: "smooth" }); toast("فضلاً أكمل الحقول المطلوبة", null, true); return; }
        const no = String(Date.now()).slice(-6);
        const pay = S.paymentMethods.find(m => m.id === draft.pay);
        const lines = cart.map(l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return `• ${p.name}${sz ? ` (${sz.label})` : ""} × ${l.qty} = ${lineUnit(l) * l.qty} ${S.currency}`; });
        const sub = subtotal(), del = delivery();
        const msg = [
          `*طلب جديد — ${S.name}*`, `رقم الطلب: #${no}`, "",
          ...lines, "",
          `المجموع: ${sub} ${S.currency}`, `التوصيل: ${del ? del + " " + S.currency : "مجاني"}`, `*الإجمالي: ${sub + del} ${S.currency}*`, "",
          `المرسل: ${draft.sName} — ${draft.sPhone}`,
          f.self.checked ? "المستلم: نفس المرسل" : `المستلم: ${draft.rName} — ${draft.rPhone}`,
          `العنوان: ${draft.city} — حي ${draft.district}${draft.address ? " — " + draft.address : ""}`,
          `الموعد: ${draft.date} | ${draft.slot}`,
          draft.note ? `الكرت: ${draft.note}` : null,
          draft.anon ? "إخفاء اسم المرسل: نعم" : null,
          `الدفع: ${pay ? pay.label : ""}`,
          draft.notes ? `ملاحظات: ${draft.notes}` : null
        ].filter(x => x !== null).join("\n");
        window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
        cart = []; saveCart();
        draft = { sName: draft.sName, sPhone: draft.sPhone, city: draft.city }; store.set("checkout", draft);
        location.hash = "#/done/" + no;
      });
    }
  }

  /* ---------------- global events ---------------- */
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add) {
      e.preventDefault();
      const p = byId(add.dataset.add);
      addToCart(p.id, { size: hasSizes(p) ? "std" : null });
      haptic();
      add.classList.add("done"); add.innerHTML = fa("check");
      setTimeout(() => { add.classList.remove("done"); add.innerHTML = fa("plus"); }, 1400);
      toast(`${esc(p.name)} انضاف للسلة`, ["السلة", "#/cart"]);
      return;
    }
    const fv = e.target.closest("[data-fav]");
    if (fv) {
      e.preventDefault();
      const id = +fv.dataset.fav;
      favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
      store.set("favs", favs); updateBadges(); haptic();
      $$(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", favs.includes(id)); b.setAttribute("aria-pressed", favs.includes(id)); });
      if (favs.includes(id)) toast("انحفظ في المفضلة", ["عرض", "#/fav"]);
      else if (location.hash.startsWith("#/fav")) route();
      return;
    }
    const rm = e.target.closest("[data-rm]");
    if (rm) { cart = cart.filter(l => l.key !== rm.dataset.rm); saveCart(); route(); return; }
    const lq = e.target.closest("[data-line] button");
    if (lq) {
      const l = cart.find(x => x.key === lq.parentElement.dataset.line);
      l.qty = Math.max(0, Math.min(20, l.qty + +lq.dataset.d));
      if (!l.qty) cart = cart.filter(x => x !== l);
      haptic(); saveCart(); route(); return;
    }
    if (e.target.closest("[data-close]")) closeDrawer();
  });

  const drawer = $("#drawer");
  function closeDrawer() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); }
  $("#menuBtn").addEventListener("click", () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
  $("#searchForm").addEventListener("submit", e => { e.preventDefault(); location.hash = "#/search?q=" + encodeURIComponent($("#searchInput").value); });

  const header = $("#header");
  addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 4), { passive: true });

  /* ---------------- static chrome ---------------- */
  $("#catnav").innerHTML = `<a href="#/c/all" data-cat="all">كل المنتجات</a>` + liveCats().map(c => `<a href="#/c/${c.id}" data-cat="${c.id}">${c.name}</a>`).join("");
  $("#drawerBody").innerHTML =
    `<div class="list"><a class="row" href="#/"><span class="ico">${fa("house")}</span>الرئيسية<span class="chev">${fa("chev-left")}</span></a></div>
     <div class="list-title">الأقسام</div>
     <div class="list">${liveCats().map(c => `<a class="row" href="#/c/${c.id}"><span class="ico">${fa(c.icon)}</span>${c.name}<span class="chev">${fa("chev-left")}</span></a>`).join("")}</div>
     <div class="list-title">تواصل معنا</div>
     <div class="list">
       <a class="row" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener"><span class="ico" style="background:#25a35a">${fab("fa-whatsapp")}</span>واتساب<span class="chev">${fa("chev-left")}</span></a>
       <a class="row" href="tel:${S.phone}"><span class="ico">${fa("phone")}</span>اتصل بنا<span class="chev">${fa("chev-left")}</span></a>
     </div>`;
  $("#footer").innerHTML = `<div class="wrap"><div class="cols">
      <div class="about"><img src="images/logo-full.png" alt="${S.name}" width="80" height="64"><p style="margin:0;max-width:320px">${S.tagline}. كل تنسيق يُجهّز يدوياً بنفس يوم التوصيل.</p>
        <div class="socials">
          <a href="${S.instagram}" target="_blank" rel="noopener" aria-label="انستقرام">${fab("fa-instagram")}</a>
          <a href="${S.snapchat}" target="_blank" rel="noopener" aria-label="سناب شات">${fab("fa-snapchat")}</a>
          <a href="${S.tiktok}" target="_blank" rel="noopener" aria-label="تيك توك">${fab("fa-tiktok")}</a>
          <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener" aria-label="واتساب">${fab("fa-whatsapp")}</a>
        </div></div>
      <div><h4>الأقسام</h4>${liveCats().slice(0, 6).map(c => `<a href="#/c/${c.id}">${c.name}</a>`).join("")}</div>
      <div><h4>حسابي</h4><a href="#/cart">السلة</a><a href="#/fav">المفضلة</a><a href="#/search">البحث</a></div>
      <div><h4>تواصل معنا</h4><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">واتساب</a><a href="tel:${S.phone}" dir="ltr" style="text-align:right">${S.phone}</a>
        <div class="pay-icons" aria-label="طرق الدفع"><span class="mada">mada</span>${fab("fa-cc-apple-pay")}${fab("fa-cc-visa")}${fab("fa-cc-mastercard")}</div></div>
    </div><div class="copy">© ${new Date().getFullYear()} ${S.name} · ${S.nameEn}</div></div>`;

  $$("[data-ic]").forEach(el => el.insertAdjacentHTML("afterbegin", fa(el.dataset.ic)));
  window.addEventListener("hashchange", route);
  updateBadges();
  route();

  /* ---------------- splash ---------------- */
  const splash = $("#splash");
  const minTime = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1500;
  const started = performance.now();
  const hide = () => {
    const wait = Math.max(0, minTime - (performance.now() - started));
    setTimeout(() => {
      splash.classList.add("out");
      document.body.classList.remove("loading");
      setTimeout(() => splash.remove(), 700);
    }, wait);
  };
  if (document.readyState === "complete") hide(); else addEventListener("load", hide, { once: true });
  setTimeout(hide, 4000); // أمان: لا تعلق الشاشة لو تأخر تحميل الخطوط
})();
