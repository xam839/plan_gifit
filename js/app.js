(function () {
  "use strict";
  const S = window.STORE, CATS = window.CATEGORIES, PRODUCTS = window.PRODUCTS, SIZES = window.SIZES;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  const money = n => `${Number(n).toLocaleString("ar-SA-u-nu-latn")} <small>${S.currency}</small>`;
  const moneyTxt = n => `${n} ${S.currency}`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = id => PRODUCTS.find(p => p.id === +id);
  const cat = id => CATS.find(c => c.id === id);
  const hasSizes = p => !["choco", "single-balloon", "card", "teddy"].includes(p.art.type);

  const I = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z"/><path d="M5 19 13 11"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 8 9 6 9-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
    wa: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>'
  };

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
  };
  let cart = store.get("cart", []);
  let favs = store.get("favs", []);
  let draft = store.get("checkout", {});

  const lineUnit = l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return p ? p.price + (sz ? sz.add : 0) : 0; };
  const subtotal = () => cart.reduce((t, l) => t + lineUnit(l) * l.qty, 0);
  const delivery = () => (subtotal() >= S.freeDeliveryOver || !cart.length) ? 0 : S.deliveryFee;
  const saveCart = () => { cart = cart.filter(l => byId(l.id)); store.set("cart", cart); updateBadges(); };

  function addToCart(id, opts = {}) {
    const key = `${id}|${opts.size || ""}`;
    const ex = cart.find(l => l.key === key);
    if (ex) ex.qty += opts.qty || 1;
    else cart.push({ key, id: +id, size: opts.size || null, qty: opts.qty || 1 });
    if (opts.note) draft.note = opts.note, store.set("checkout", draft);
    saveCart();
  }

  function updateBadges() {
    const n = cart.reduce((t, l) => t + l.qty, 0);
    $$("[data-cart-count]").forEach(b => { b.textContent = n; b.hidden = !n; });
    $$("[data-fav-count]").forEach(b => { b.textContent = favs.length; b.hidden = !favs.length; });
  }

  let toastT;
  function toast(msg, link) {
    const t = $("#toast");
    t.innerHTML = `<span class="ok">${I.check}</span><span>${msg}</span>${link ? `<a href="${link[1]}">${link[0]}</a>` : ""}`;
    t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------------- components ---------------- */
  function cardHTML(p) {
    const fav = favs.includes(p.id);
    const sale = p.oldPrice ? Math.round(100 - p.price / p.oldPrice * 100) : 0;
    return `<article class="card">
      ${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : sale ? `<span class="tag sale">خصم ${sale}%</span>` : ""}
      <button class="fav-btn ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="أضف للمفضلة" aria-pressed="${fav}">${I.heart}</button>
      <a href="#/p/${p.id}" class="art">${productArt(p)}</a>
      <div class="card-body">
        <a href="#/p/${p.id}"><h3>${esc(p.name)}</h3></a>
        <div class="price-row">
          <span class="price">${money(p.price)}${p.oldPrice ? `<span class="old">${p.oldPrice}</span>` : ""}</span>
          <button class="add-btn" data-add="${p.id}" aria-label="أضف للسلة">${I.plus}</button>
        </div>
      </div></article>`;
  }
  const gridHTML = list => list.length ? `<div class="grid">${list.map(cardHTML).join("")}</div>` :
    `<div class="empty"><div class="em">🥀</div><h3>ما لقينا شيء</h3><p>جرّب كلمة ثانية أو تصفّح الأقسام</p><a class="btn ghost" href="#/categories">تصفّح الأقسام</a></div>`;

  function sectionHead(title, sub, link) {
    return `<div class="section-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${link ? `<a class="see-all" href="${link}">عرض الكل ${I.chev}</a>` : ""}</div>`;
  }

  /* ---------------- pages ---------------- */
  const pages = {
    home() {
      const best = PRODUCTS.filter(p => p.badge || p.oldPrice).slice(0, 8);
      const h1 = byId(1), h2 = byId(13);
      return `
      <section class="hero wrap"><div class="hero-card">
        <div class="hero-text">
          <span class="eyebrow">🌷 توصيل في نفس اليوم</span>
          <h1>ورد طازج<br>يوصل <em>إحساسك</em></h1>
          <p>بوكيهات وفازات وصناديق ورد منسّقة يدوياً، مع كرت إهداء مجاني وتوصيل لباب البيت.</p>
          <div class="hero-ctas"><a href="#/c/bouquets" class="btn">تسوّق الآن</a><a href="#/categories" class="btn ghost">المناسبات</a></div>
        </div>
        <div class="hero-art"><div class="art a1">${productArt(h1)}</div><div class="art a2">${productArt(h2)}</div></div>
      </div></section>

      <div class="wrap"><div class="trust">
        <div>${I.truck}<p style="margin:0"><b>توصيل سريع</b><span>نفس اليوم قبل ${S.sameDayCutoffHour > 12 ? S.sameDayCutoffHour - 12 : S.sameDayCutoffHour} م</span></p></div>
        <div>${I.leaf}<p style="margin:0"><b>ورد طازج</b><span>يومياً من المزرعة</span></p></div>
        <div>${I.card}<p style="margin:0"><b>كرت إهداء مجاني</b><span>اكتب رسالتك</span></p></div>
        <div>${I.clock}<p style="margin:0"><b>اختر وقت التوصيل</b><span>بالتاريخ والساعة</span></p></div>
      </div></div>

      <section class="section wrap">
        ${sectionHead("تسوّق حسب المناسبة", "كل مناسبة لها وردها")}
        <div class="occasions">${CATS.map(c => `<a class="occ" href="#/c/${c.id}"><i style="background:${c.tone}">${c.icon}</i>${c.name}</a>`).join("")}</div>
      </section>

      <section class="section wrap">
        ${sectionHead("الأكثر طلباً", "اختيارات عملائنا المفضلة", "#/c/all")}
        <div class="rail">${best.map(cardHTML).join("")}</div>
      </section>

      <section class="wrap"><div class="banner">
        <h3>فالنتاين قرّب ❤️</h3>
        <p>احجز هديتك من الحين واختر يوم التوصيل — نوصلها في الوقت اللي تحدده.</p>
        <a href="#/c/valentine" class="btn light">تسوّق الفالنتاين</a>
        <div class="deco">${roseIcon(90)}</div>
      </div></section>

      ${["bouquets", "vases", "boxes", "birthday"].map(id => {
        const c = cat(id);
        return `<section class="section wrap">${sectionHead(c.name, c.desc, `#/c/${id}`)}
          <div class="rail">${PRODUCTS.filter(p => p.cats.includes(id)).map(cardHTML).join("")}</div></section>`;
      }).join("")}

      <section class="section wrap">
        ${sectionHead("كمّل هديتك", "إضافات تخلي الهدية أحلى", "#/c/addons")}
        <div class="rail">${PRODUCTS.filter(p => p.cats[0] === "addons").map(cardHTML).join("")}</div>
      </section>`;
    },

    categories() {
      return `<div class="wrap"><div class="page-head"><h1>الأقسام</h1><p>اختر القسم أو المناسبة</p></div>
        <div class="cat-grid">
          <a class="cat-tile" href="#/c/all" style="background:var(--ink);color:#fff"><i>✨</i><div><b>كل المنتجات</b><span style="color:#cbbdb5">${PRODUCTS.length} منتج</span></div></a>
          ${CATS.map(c => `<a class="cat-tile" href="#/c/${c.id}" style="background:${c.tone}"><i>${c.icon}</i><div><b>${c.name}</b><span>${PRODUCTS.filter(p => p.cats.includes(c.id)).length} منتج</span></div></a>`).join("")}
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
        <div class="page-head"><div class="crumbs"><a href="#/">الرئيسية</a>/<a href="#/categories">الأقسام</a>/<span>${c.name}</span></div>
          <h1>${c.icon ? c.icon + " " : ""}${c.name}</h1><p>${c.desc}</p></div>
        <div class="chips">${[{ id: "all", name: "الكل" }, ...CATS].map(x => `<a class="chip ${x.id === id ? "active" : ""}" href="#/c/${x.id}">${x.name}</a>`).join("")}</div>
        <div class="toolbar"><span class="count">${list.length} منتج</span>
          <select class="select" id="sortSel" aria-label="ترتيب">
            <option value="def" ${sort === "def" ? "selected" : ""}>الترتيب: المميز</option>
            <option value="low" ${sort === "low" ? "selected" : ""}>السعر: الأقل أولاً</option>
            <option value="high" ${sort === "high" ? "selected" : ""}>السعر: الأعلى أولاً</option>
          </select></div>
        ${gridHTML(list)}</div>`;
    },

    product(id) {
      const p = byId(id);
      if (!p) return pages.notfound();
      const c = cat(p.cats[0]);
      const addons = PRODUCTS.filter(x => x.cats[0] === "addons" && x.id !== p.id);
      const related = PRODUCTS.filter(x => x.id !== p.id && x.cats.some(k => p.cats.includes(k))).slice(0, 8);
      const fav = favs.includes(p.id);
      const flower = hasSizes(p);
      return `<div class="wrap">
        <div class="crumbs" style="padding-top:14px"><a href="#/">الرئيسية</a>/<a href="#/c/${c.id}">${c.name}</a>/<span>${esc(p.name)}</span></div>
        <div class="pdp">
          <div class="pdp-media">
            ${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ""}
            <button class="fav-btn ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="أضف للمفضلة" aria-pressed="${fav}">${I.heart}</button>
            <div class="art">${productArt(p)}</div>
          </div>
          <form class="pdp-info" id="pdpForm">
            <h1>${esc(p.name)}</h1>
            <div class="price" id="pdpPrice">${money(p.price)}${p.oldPrice ? `<span class="old">${p.oldPrice}</span>` : ""}</div>
            <p class="desc">${esc(p.desc)}</p>

            ${flower ? `<div class="opt"><div class="opt-label">الحجم <span>يتغيّر عدد الورد حسب الحجم</span></div>
              <div class="seg">${SIZES.map((s, i) => `<label><input type="radio" name="size" value="${s.id}" ${i === 0 ? "checked" : ""}><div>${s.label}<small>${s.add ? "+" + s.add + " " + S.currency : "السعر الأساسي"}</small></div></label>`).join("")}</div></div>` : ""}

            ${flower ? `<div class="opt"><div class="opt-label">أضف لهديتك <span>اختياري</span></div>
              <div class="addons">${addons.map(a => `<label class="addon"><span class="art">${productArt(a)}</span><span class="n">${esc(a.name)}<small>+${a.price} ${S.currency}</small></span><input type="checkbox" name="addon" value="${a.id}"></label>`).join("")}</div></div>` : ""}

            <div class="opt field"><label for="note">رسالة كرت الإهداء <span>(مجاناً)</span></label>
              <textarea class="input" id="note" name="note" maxlength="200" placeholder="مثال: كل عام وأنتِ بخير يا أغلى الناس 🤍">${esc(draft.note || "")}</textarea>
              <div class="counter"><span id="noteCount">${(draft.note || "").length}</span>/200</div></div>

            <div class="buy-row"><div class="qty" data-qty><button type="button" data-d="-1" aria-label="إنقاص">−</button><span>1</span><button type="button" data-d="1" aria-label="زيادة">+</button></div>
              <button class="btn" type="submit">${I.plus} أضف للسلة</button></div>

            <div class="perks">
              <div>${I.truck}<span>توصيل خلال نفس اليوم للطلبات قبل الساعة ${S.sameDayCutoffHour > 12 ? S.sameDayCutoffHour - 12 : S.sameDayCutoffHour} م</span></div>
              <div>${I.leaf}<span>ورد طبيعي طازج — قد يختلف التنسيق قليلاً حسب توفّر الموسم</span></div>
              <div>${I.card}<span>توصيل مجاني للطلبات فوق ${S.freeDeliveryOver} ${S.currency}</span></div>
            </div>

            <div class="sticky-cta"><div class="qty" data-qty><button type="button" data-d="-1" aria-label="إنقاص">−</button><span>1</span><button type="button" data-d="1" aria-label="زيادة">+</button></div>
              <button class="btn" type="submit"><span>أضف للسلة</span> · <span data-total>${p.price}</span> ${S.currency}</button></div>
          </form>
        </div>
        ${related.length ? `<section class="section">${sectionHead("قد يعجبك أيضاً")}<div class="rail">${related.map(cardHTML).join("")}</div></section>` : ""}
      </div>`;
    },

    cart() {
      if (!cart.length) return `<div class="wrap"><div class="empty"><div class="em">🛍️</div><h3>سلتك فاضية</h3><p>أضف ورد يفرّح أحد تحبه</p><a class="btn" href="#/">ابدأ التسوق</a></div></div>`;
      const sub = subtotal(), del = delivery(), left = Math.max(0, S.freeDeliveryOver - sub);
      return `<div class="wrap"><div class="page-head"><h1>السلة</h1><p>${cart.reduce((t, l) => t + l.qty, 0)} منتجات</p></div>
        <div class="cart-layout">
          <div>${cart.map(l => {
            const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size);
            return `<div class="line"><a href="#/p/${p.id}" class="art">${productArt(p)}</a>
              <div class="line-info"><h4>${esc(p.name)}</h4>
                <div class="meta">${sz ? "الحجم: " + sz.label : esc(cat(p.cats[0]).name)}</div>
                <div class="price" style="font-size:14.5px">${money(lineUnit(l) * l.qty)}</div>
                <div class="line-foot"><div class="qty sm" data-line="${esc(l.key)}"><button type="button" data-d="-1" aria-label="إنقاص">−</button><span>${l.qty}</span><button type="button" data-d="1" aria-label="زيادة">+</button></div>
                <button class="rm" data-rm="${esc(l.key)}">حذف</button></div>
              </div></div>`;
          }).join("")}</div>
          <aside class="summary"><h3>ملخص الطلب</h3>
            <div class="progress">${left ? `باقي <b>${moneyTxt(left)}</b> وتحصل على توصيل مجاني 🚚` : "🎉 مبروك! حصلت على توصيل مجاني"}<div class="bar"><i style="width:${Math.min(100, sub / S.freeDeliveryOver * 100)}%"></i></div></div>
            <div class="sum-row"><span>المجموع</span><span>${money(sub)}</span></div>
            <div class="sum-row"><span>التوصيل</span><span>${del ? money(del) : "مجاني"}</span></div>
            <div class="sum-row total"><span>الإجمالي</span><span>${money(sub + del)}</span></div>
            <a href="#/checkout" class="btn block" style="margin-top:14px">إتمام الطلب</a>
            <a href="#/" class="btn ghost block" style="margin-top:8px">متابعة التسوق</a>
          </aside></div></div>`;
    },

    checkout() {
      if (!cart.length) { location.hash = "#/cart"; return ""; }
      const now = new Date();
      const startOffset = now.getHours() >= S.sameDayCutoffHour ? 1 : 0;
      const days = Array.from({ length: 8 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + startOffset); return d; });
      const fmt = (d, o) => d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", o);
      const dayLabel = (d, i) => i + startOffset === 0 ? "اليوم" : i + startOffset === 1 ? "بكرة" : fmt(d, { weekday: "short" });
      const d = draft;
      const sub = subtotal(), del = delivery();
      return `<div class="wrap"><div class="page-head"><div class="crumbs"><a href="#/cart">السلة</a>/<span>إتمام الطلب</span></div><h1>إتمام الطلب</h1></div>
        <form class="cart-layout" id="checkoutForm" novalidate>
          <div class="steps">
            <section class="step"><h3><i>1</i>بياناتك</h3><div class="fgrid two">
              <div class="field"><label for="sName">اسمك</label><input class="input" id="sName" name="sName" required value="${esc(d.sName)}" autocomplete="name"></div>
              <div class="field"><label for="sPhone">رقم جوالك</label><input class="input" id="sPhone" name="sPhone" required inputmode="tel" placeholder="05xxxxxxxx" value="${esc(d.sPhone)}" autocomplete="tel" dir="ltr" style="text-align:right"></div>
            </div></section>

            <section class="step"><h3><i>2</i>بيانات المستلم</h3><div class="fgrid">
              <label class="switch">الهدية لي أنا<input type="checkbox" name="self" id="selfChk" ${d.self ? "checked" : ""}></label>
              <div class="fgrid two" id="recipBox" ${d.self ? "hidden" : ""}>
                <div class="field"><label for="rName">اسم المستلم</label><input class="input" id="rName" name="rName" value="${esc(d.rName)}"></div>
                <div class="field"><label for="rPhone">جوال المستلم</label><input class="input" id="rPhone" name="rPhone" inputmode="tel" placeholder="05xxxxxxxx" value="${esc(d.rPhone)}" dir="ltr" style="text-align:right"></div>
              </div>
              <div class="fgrid two">
                <div class="field"><label for="city">المدينة</label><select class="input" id="city" name="city" required>${S.cities.map(c => `<option ${d.city === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
                <div class="field"><label for="district">الحي</label><input class="input" id="district" name="district" required value="${esc(d.district)}"></div>
              </div>
              <div class="field"><label for="address">العنوان أو رابط الموقع <span>(اختياري)</span></label><input class="input" id="address" name="address" placeholder="اسم الشارع أو رابط قوقل ماب" value="${esc(d.address)}"></div>
            </div></section>

            <section class="step"><h3><i>3</i>موعد التوصيل</h3>
              <div class="dates">${days.map((x, i) => { const v = x.toISOString().slice(0, 10); return `<label><input type="radio" name="date" value="${v}" ${(d.date === v || (!days.some(y => y.toISOString().slice(0, 10) === d.date) && i === 0)) ? "checked" : ""}><div>${dayLabel(x, i)}<b>${x.getDate()}</b>${fmt(x, { month: "short" })}</div></label>`; }).join("")}</div>
              <div class="opt-label" style="margin-top:16px">الوقت</div>
              <div class="seg slots">${S.timeSlots.map((t, i) => `<label><input type="radio" name="slot" value="${t}" ${(d.slot ? d.slot === t : i === 0) ? "checked" : ""}><div>${t}</div></label>`).join("")}</div>
            </section>

            <section class="step"><h3><i>4</i>كرت الإهداء</h3><div class="fgrid">
              <div class="field"><textarea class="input" name="note" id="ckNote" maxlength="200" placeholder="اكتب رسالتك هنا…">${esc(d.note)}</textarea></div>
              <label class="switch">إخفاء اسمي عن المستلم<input type="checkbox" name="anon" ${d.anon ? "checked" : ""}></label>
            </div></section>

            <section class="step"><h3><i>5</i>طريقة الدفع</h3><div class="pay">
              ${S.paymentMethods.map((m, i) => `<label><input type="radio" name="pay" value="${m.id}" ${(d.pay ? d.pay === m.id : i === 0) ? "checked" : ""}><div>${m.label}<span>${m.hint}</span></div></label>`).join("")}
            </div>
            <div class="field" style="margin-top:12px"><label for="notes">ملاحظات إضافية <span>(اختياري)</span></label><input class="input" id="notes" name="notes" value="${esc(d.notes)}"></div>
            </section>
          </div>

          <aside class="summary"><h3>طلبك</h3>
            ${cart.map(l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return `<div class="sum-row"><span>${esc(p.name)}${sz && sz.add ? ` (${sz.label})` : ""} × ${l.qty}</span><span>${money(lineUnit(l) * l.qty)}</span></div>`; }).join("")}
            <div class="sum-row" style="border-top:1px dashed var(--line);margin-top:6px;padding-top:10px"><span>التوصيل</span><span>${del ? money(del) : "مجاني"}</span></div>
            <div class="sum-row total"><span>الإجمالي</span><span>${money(sub + del)}</span></div>
            <button class="btn wa block" type="submit" style="margin-top:14px">${I.wa} تأكيد الطلب عبر واتساب</button>
            <p class="hint" style="text-align:center;margin:10px 0 0">بنرسل لك تأكيد الطلب وتفاصيل الدفع على الواتساب</p>
          </aside>
        </form></div>`;
    },

    done(no) {
      return `<div class="wrap"><div class="done fade"><div class="ring">${I.check}</div>
        <h1>تم استلام طلبك 🌹</h1><p>شكراً لك! أرسلنا تفاصيل الطلب على الواتساب وبنتواصل معك لتأكيد الدفع والتوصيل.</p>
        <div class="order-no">رقم الطلب #${esc(no)}</div><br>
        <a class="btn" href="#/">العودة للمتجر</a></div></div>`;
    },

    search(q) {
      const term = (q.get("q") || "").trim();
      const norm = s => s.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
      const n = norm(term);
      const res = term ? PRODUCTS.filter(p => norm(p.name + " " + p.desc + " " + p.cats.map(c => cat(c).name).join(" ")).includes(n)) : [];
      return `<div class="wrap search-page">
        <form class="search" id="searchForm2" role="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" id="searchInput2" placeholder="ابحث عن بوكيه، فازة، هدية…" value="${esc(term)}" autocomplete="off"></form>
        ${term ? `<p class="hint">${res.length} نتيجة لـ «${esc(term)}»</p>${gridHTML(res)}` :
          `<div class="opt-label">عمليات بحث شائعة</div><div class="suggest">${["جوري أحمر", "فازة", "بوكس", "عيد ميلاد", "تخرج", "شوكولاتة", "أوركيد", "بالون"].map(s => `<a class="chip" href="#/search?q=${encodeURIComponent(s)}">${s}</a>`).join("")}</div>
           <section class="section">${sectionHead("تصفّح الأقسام")}<div class="occasions">${CATS.map(c => `<a class="occ" href="#/c/${c.id}"><i style="background:${c.tone}">${c.icon}</i>${c.name}</a>`).join("")}</div></section>`}
      </div>`;
    },

    fav() {
      const list = PRODUCTS.filter(p => favs.includes(p.id));
      return `<div class="wrap"><div class="page-head"><h1>المفضلة</h1><p>${list.length ? list.length + " منتج محفوظ" : ""}</p></div>
        ${list.length ? gridHTML(list) : `<div class="empty"><div class="em">🤍</div><h3>ما عندك مفضلة للحين</h3><p>اضغط على القلب في أي منتج عشان تحفظه هنا</p><a class="btn" href="#/">تصفّح المنتجات</a></div>`}</div>`;
    },

    notfound() { return `<div class="wrap"><div class="empty"><div class="em">🥀</div><h3>الصفحة غير موجودة</h3><a class="btn" href="#/">الرئيسية</a></div></div>`; }
  };

  /* ---------------- router ---------------- */
  function route() {
    const raw = location.hash.slice(1) || "/";
    const [path, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    let html, tab = "", catActive = "";
    document.body.classList.remove("has-sticky-cta");
    switch (parts[0]) {
      case undefined: html = pages.home(); tab = "home"; break;
      case "categories": html = pages.categories(); tab = "categories"; break;
      case "c": html = pages.category(parts[1], q); tab = "categories"; catActive = parts[1]; break;
      case "p": html = pages.product(parts[1]); document.body.classList.add("has-sticky-cta"); break;
      case "cart": html = pages.cart(); tab = "cart"; break;
      case "checkout": html = pages.checkout(); tab = "cart"; break;
      case "done": html = pages.done(parts[1]); break;
      case "search": html = pages.search(q); tab = "search"; break;
      case "fav": html = pages.fav(); tab = "fav"; break;
      default: html = pages.notfound();
    }
    if (!html) return;
    app.innerHTML = `<div class="fade">${html}</div>`;
    $$("#bottomnav a").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
    $$("#catnav a").forEach(a => a.classList.toggle("active", a.dataset.cat === catActive));
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    closeDrawer();
    bindPage(parts[0], parts[1]);
    const titles = { p: byId(parts[1])?.name, c: cat(parts[1])?.name, cart: "السلة", checkout: "إتمام الطلب", fav: "المفضلة", search: "البحث", categories: "الأقسام" };
    document.title = (titles[parts[0]] ? titles[parts[0]] + " | " : "") + S.name + " | ورود وهدايا";
  }

  function bindPage(kind, id) {
    if (kind === "c") $("#sortSel")?.addEventListener("change", e => { location.hash = `#/c/${id}?sort=${e.target.value}`; });

    if (kind === "search") {
      const inp = $("#searchInput2");
      if (!inp.value) setTimeout(() => inp.focus(), 50);
      $("#searchForm2").addEventListener("submit", e => { e.preventDefault(); location.hash = "#/search?q=" + encodeURIComponent(inp.value); });
    }

    if (kind === "p") {
      const p = byId(id); if (!p) return;
      const form = $("#pdpForm");
      let qty = 1;
      const unit = () => {
        const sz = SIZES.find(s => s.id === form.size?.value);
        const adds = $$("input[name=addon]:checked", form).reduce((t, c) => t + byId(c.value).price, 0);
        return { base: p.price + (sz ? sz.add : 0), adds };
      };
      const refresh = () => {
        const u = unit();
        $$("[data-qty] span", form).forEach(s => s.textContent = qty);
        $("#pdpPrice").innerHTML = money(u.base) + (p.oldPrice && !(form.size && form.size.value !== "std") ? `<span class="old">${p.oldPrice}</span>` : "");
        $$("[data-total]", form).forEach(s => s.textContent = u.base * qty + u.adds);
      };
      form.addEventListener("change", refresh);
      $$("[data-qty] button", form).forEach(b => b.addEventListener("click", () => { qty = Math.max(1, Math.min(20, qty + +b.dataset.d)); refresh(); }));
      const note = $("#note");
      note.addEventListener("input", () => { $("#noteCount").textContent = note.value.length; });
      form.addEventListener("submit", e => {
        e.preventDefault();
        addToCart(p.id, { size: hasSizes(p) ? form.size.value : null, qty, note: note.value.trim() });
        $$("input[name=addon]:checked", form).forEach(c => addToCart(c.value));
        toast("انضاف للسلة", ["عرض السلة", "#/cart"]);
      });
    }

    if (kind === "checkout") {
      const f = $("#checkoutForm"); if (!f) return;
      const persist = () => {
        const fd = new FormData(f);
        draft = Object.fromEntries(fd.entries());
        draft.self = f.self.checked; draft.anon = f.anon.checked;
        store.set("checkout", draft);
      };
      f.addEventListener("input", persist);
      f.addEventListener("change", e => { if (e.target.id === "selfChk") $("#recipBox").hidden = e.target.checked; persist(); });
      f.addEventListener("submit", e => {
        e.preventDefault(); persist();
        const req = ["sName", "sPhone", "district"]; if (!f.self.checked) req.push("rName", "rPhone");
        let bad = null;
        req.forEach(n => { const el = f[n]; const v = el.value.trim(); const ok = /Phone$/.test(n) ? /^0?5\d{8}$/.test(v.replace(/\s|-/g, "").replace(/^(\+?966)/, "0")) : v.length > 1; el.classList.toggle("err", !ok); if (!ok && !bad) bad = el; });
        if (bad) { bad.focus(); bad.scrollIntoView({ block: "center", behavior: "smooth" }); toast("فضلاً أكمل الحقول المطلوبة"); return; }
        const no = String(Date.now()).slice(-6);
        const pay = S.paymentMethods.find(m => m.id === draft.pay);
        const lines = cart.map(l => { const p = byId(l.id); const sz = SIZES.find(s => s.id === l.size); return `• ${p.name}${sz ? ` (${sz.label})` : ""} × ${l.qty} = ${lineUnit(l) * l.qty} ${S.currency}`; });
        const sub = subtotal(), del = delivery();
        const msg = [
          `🌹 *طلب جديد #${no}*`, "",
          ...lines, "",
          `المجموع: ${sub} ${S.currency}`, `التوصيل: ${del ? del + " " + S.currency : "مجاني"}`, `*الإجمالي: ${sub + del} ${S.currency}*`, "",
          `👤 المرسل: ${draft.sName} — ${draft.sPhone}`,
          f.self.checked ? "🎁 المستلم: نفس المرسل" : `🎁 المستلم: ${draft.rName} — ${draft.rPhone}`,
          `📍 ${draft.city} — حي ${draft.district}${draft.address ? " — " + draft.address : ""}`,
          `🗓️ ${draft.date} | ${draft.slot}`,
          draft.note ? `💌 الكرت: ${draft.note}` : "",
          draft.anon ? "🙈 إخفاء اسم المرسل" : "",
          `💳 الدفع: ${pay ? pay.label : ""}`,
          draft.notes ? `📝 ملاحظات: ${draft.notes}` : ""
        ].filter(x => x !== "" || true).join("\n").replace(/\n{3,}/g, "\n\n");
        window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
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
      toast(`${p.name} انضاف للسلة`, ["السلة", "#/cart"]);
      return;
    }
    const fv = e.target.closest("[data-fav]");
    if (fv) {
      e.preventDefault();
      const id = +fv.dataset.fav;
      favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
      store.set("favs", favs); updateBadges();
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
      saveCart(); route(); return;
    }
    if (e.target.closest("[data-close]")) closeDrawer();
  });

  const drawer = $("#drawer");
  function closeDrawer() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); }
  $("#menuBtn").addEventListener("click", () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

  $("#searchForm").addEventListener("submit", e => { e.preventDefault(); location.hash = "#/search?q=" + encodeURIComponent($("#searchInput").value); });

  /* ---------------- static chrome ---------------- */
  const logoHTML = `${roseIcon(15)}<span>${S.name}<small>${S.tagline}</small></span>`;
  $("#logo").innerHTML = logoHTML;
  $("#drawerLogo").innerHTML = `${roseIcon(13)}${S.name}`;
  $("#topbar").innerHTML = `🚚 توصيل <b>مجاني</b> للطلبات فوق ${S.freeDeliveryOver} ${S.currency} · توصيل في نفس اليوم`;
  $("#catnav").innerHTML = `<a href="#/c/all" data-cat="all">كل المنتجات</a>` + CATS.map(c => `<a href="#/c/${c.id}" data-cat="${c.id}">${c.name}</a>`).join("");
  $("#drawerCats").innerHTML = `<a class="drawer-link" href="#/"><i style="background:var(--soft)">🏠</i>الرئيسية</a>` +
    CATS.map(c => `<a class="drawer-link" href="#/c/${c.id}"><i style="background:${c.tone}">${c.icon}</i>${c.name}</a>`).join("") +
    `<hr style="border:0;border-top:1px solid var(--line);margin:12px 0"><a class="drawer-link" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener"><i style="background:#e3f5ea;color:#1fa855">${I.wa}</i>تواصل معنا واتساب</a>`;
  $("#footer").innerHTML = `<div class="wrap"><div class="cols">
      <div class="brand"><div class="logo">${logoHTML}</div><p style="margin:0;opacity:.75;max-width:320px">نصمّم الورد بحب ونوصله بعناية. كل تنسيق يُجهّز يدوياً بنفس يوم التوصيل.</p>
        <div class="pay-icons"><span>مدى</span><span>Apple Pay</span><span>Visa</span><span>تحويل بنكي</span><span>كاش</span></div></div>
      <div><h4>الأقسام</h4>${CATS.slice(0, 5).map(c => `<a href="#/c/${c.id}">${c.name}</a>`).join("")}</div>
      <div><h4>المساعدة</h4><a href="#/cart">السلة</a><a href="#/fav">المفضلة</a><a href="#/search">البحث</a></div>
      <div><h4>تواصل معنا</h4><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">واتساب</a><a href="tel:${S.phone}" dir="ltr" style="text-align:right">${S.phone}</a><a href="${S.instagram}" target="_blank" rel="noopener">انستقرام</a></div>
    </div><div class="copy">© ${new Date().getFullYear()} ${S.name} — جميع الحقوق محفوظة</div></div>`;

  window.addEventListener("hashchange", route);
  updateBadges();
  route();
})();
