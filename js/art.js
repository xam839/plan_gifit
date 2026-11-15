/* رسومات SVG تلقائية للمنتجات (بديل مؤقت عن الصور الحقيقية) */
(function () {
  const P = () => window.PALETTES;
  let uid = 0;

  // وردة جوري: طبقات بتلات حلزونية
  function rose(x, y, r, c) {
    const [main, light, dark] = c;
    return `<g transform="translate(${x} ${y})">
      <circle r="${r}" fill="${dark}"/>
      <path d="M${-r*.95} ${r*.1} Q${-r*.6} ${-r*.95} ${r*.2} ${-r*.9} Q${r*.95} ${-r*.6} ${r*.9} ${r*.2} Q${r*.5} ${r*.95} ${-r*.3} ${r*.85} Q${-r*.95} ${r*.6} ${-r*.95} ${r*.1}Z" fill="${main}"/>
      <path d="M${-r*.6} ${-r*.05} Q${-r*.4} ${-r*.65} ${r*.15} ${-r*.6} Q${r*.65} ${-r*.35} ${r*.55} ${r*.2} Q${r*.25} ${r*.6} ${-r*.25} ${r*.5} Q${-r*.65} ${r*.3} ${-r*.6} ${-r*.05}Z" fill="${light}" opacity=".55"/>
      <path d="M${-r*.35} ${-r*.1} Q${-r*.15} ${-r*.45} ${r*.2} ${-r*.3} Q${r*.4} ${0} ${r*.15} ${r*.25} Q${-r*.2} ${r*.35} ${-r*.35} ${-r*.1}Z" fill="${dark}" opacity=".6"/>
      <path d="M${-r*.12} ${-r*.08} Q${r*.05} ${-r*.22} ${r*.15} ${-r*.02} Q${r*.05} ${r*.12} ${-r*.12} ${-r*.08}Z" fill="${main}"/>
    </g>`;
  }

  function leaf(x, y, s, rot, col = "#5f7f5a") {
    return `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0 Q14 -10 30 0 Q14 10 0 0Z" fill="${col}"/>`;
  }

  function cluster(cx, cy, w, h, c, n, seed = 1) {
    let rnd = seed * 9301;
    const rand = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
    let out = "";
    // أوراق أولاً
    for (let i = 0; i < n * .8; i++) {
      out += leaf(cx + (rand() - .5) * w * 1.1, cy + (rand() - .5) * h * 1.1, .9 + rand() * .6, rand() * 360);
    }
    const pts = [];
    for (let i = 0; i < n; i++) pts.push([cx + (rand() - .5) * w, cy + (rand() - .5) * h, 0]);
    pts.sort((a, b) => a[1] - b[1]);
    pts.forEach(([x, y], i) => {
      const pal = c.length === 3 && Array.isArray(c[0]) ? c[i % 3] : c;
      out += rose(x, y, 15 + rand() * 6, pal);
    });
    // جبسوفيلا
    for (let i = 0; i < n * .6; i++) out += `<circle cx="${cx + (rand() - .5) * w * 1.15}" cy="${cy + (rand() - .5) * h * 1.15}" r="${1.6 + rand() * 1.5}" fill="#fff" opacity=".9"/>`;
    return out;
  }

  function mixedPal(name) {
    const p = P()[name] || P().red;
    if (name === "mixed" || name === "pastel") {
      // كل لون يصبح لوحة مستقلة
      return p.map(col => [col, shade(col, 30), shade(col, -25)]);
    }
    return p;
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, v + amt));
    return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, "0")).join("");
  }

  function bg(tone) {
    const id = "g" + (++uid);
    return { id, defs: `<radialGradient id="${id}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${tone}"/></radialGradient>` };
  }

  const shapes = {
    bouquet(a) {
      const c = mixedPal(a.palette);
      const big = a.big;
      const wrap = a.wrap || "#efe2d3";
      return `
        <path d="M70 120 L100 260 L130 260 L160 120Z" fill="${shade(wrap, -15)}"/>
        ${cluster(115, big ? 115 : 120, big ? 130 : 105, big ? 85 : 70, c, big ? 26 : 14, a.palette.length)}
        <path d="M40 125 Q60 110 115 160 L102 262 Z" fill="${wrap}"/>
        <path d="M190 125 Q170 110 115 160 L128 262 Z" fill="${shade(wrap, -8)}"/>
        <path d="M100 200 Q115 214 130 200 L128 216 Q115 226 102 216Z" fill="#c9a46a"/>
        <path d="M115 210 q-22 18 -30 34 M115 210 q22 18 30 34" stroke="#c9a46a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    },
    vase(a) {
      const c = mixedPal(a.palette);
      const glass = a.vase === "glass";
      const col = glass ? "rgba(190,215,225,.45)" : a.vase;
      return `
        ${glass ? `<path d="M110 160 L105 250 M118 160 L118 250 M126 160 L131 250" stroke="#6f8f65" stroke-width="3"/>` : ""}
        ${cluster(117, 112, 110, 70, c, 13, 3)}
        <path d="M82 160 Q78 210 92 250 Q117 262 142 250 Q156 210 152 160 Z" fill="${col}" ${glass ? 'stroke="rgba(255,255,255,.9)" stroke-width="2"' : ""}/>
        <ellipse cx="117" cy="160" rx="35" ry="7" fill="${glass ? "rgba(255,255,255,.6)" : shade(a.vase, -20)}"/>
        <path d="M92 172 Q90 210 100 240" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>`;
    },
    box(a) {
      const c = mixedPal(a.palette);
      return `
        <ellipse cx="117" cy="245" rx="72" ry="14" fill="${shade(a.box, -25)}"/>
        <rect x="45" y="150" width="144" height="95" fill="${a.box}"/>
        <ellipse cx="117" cy="150" rx="72" ry="22" fill="${shade(a.box, -30)}"/>
        <clipPath id="bx${uid}"><ellipse cx="117" cy="145" rx="70" ry="40"/></clipPath>
        <g clip-path="url(#bx${uid})">${cluster(117, 130, 130, 50, c, 18, 7)}</g>
        <rect x="45" y="195" width="144" height="10" fill="#c9a46a" opacity=".9"/>
        <text x="117" y="232" text-anchor="middle" font-size="11" fill="#c9a46a" font-family="serif" letter-spacing="3">${(window.STORE?.name || "")}</text>`;
    },
    balloon(a) {
      const c = mixedPal(a.palette);
      return `
        <path d="M150 105 Q160 160 132 200" stroke="#999" stroke-width="1.5" fill="none"/>
        <ellipse cx="152" cy="65" rx="34" ry="40" fill="${a.balloon}"/>
        <ellipse cx="140" cy="50" rx="8" ry="12" fill="#fff" opacity=".5"/>
        <path d="M148 104 l8 0 l-4 7z" fill="${a.balloon}"/>
        ${cluster(100, 160, 90, 55, c, 10, 4)}
        <path d="M72 170 L95 260 L115 260 L130 170Z" fill="#efe2d3"/>
        <path d="M95 225 Q105 233 115 225" stroke="#c9a46a" stroke-width="5" fill="none"/>`;
    },
    basket(a) {
      const c = mixedPal(a.palette);
      return `
        <path d="M60 160 Q117 40 174 160" stroke="#a87c4f" stroke-width="7" fill="none"/>
        ${cluster(117, 150, 120, 45, c, 15, 5)}
        <path d="M50 165 L184 165 L168 245 L66 245Z" fill="#c49a6c"/>
        ${[180, 200, 220].map(y => `<path d="M${50 + (y - 165) * .2} ${y} L${184 - (y - 165) * .2} ${y}" stroke="#a87c4f" stroke-width="3"/>`).join("")}
        ${[80, 105, 130, 155].map(x => `<path d="M${x} 165 L${x + (117 - x) * .1} 245" stroke="#a87c4f" stroke-width="2"/>`).join("")}`;
    },
    choco() {
      let s = `<rect x="45" y="85" width="144" height="144" rx="10" fill="#3b2418"/><rect x="53" y="93" width="128" height="128" rx="6" fill="#5a3826"/>`;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = 69 + i * 32, y = 109 + j * 32;
        s += `<circle cx="${x}" cy="${y}" r="12" fill="${(i + j) % 3 === 0 ? "#e8d6bf" : (i + j) % 3 === 1 ? "#7a4b31" : "#2a170e"}"/><circle cx="${x - 3}" cy="${y - 4}" r="3" fill="#fff" opacity=".25"/>`;
      }
      return s + `<path d="M117 85 L117 229 M45 157 L189 157" stroke="#c9a46a" stroke-width="6" opacity=".9"/>`;
    },
    "single-balloon"(a) {
      return `<path d="M117 175 Q105 220 125 262" stroke="#999" stroke-width="1.5" fill="none"/>
        <ellipse cx="117" cy="115" rx="52" ry="60" fill="${a.balloon}"/>
        <ellipse cx="98" cy="90" rx="12" ry="18" fill="#fff" opacity=".45"/>
        <path d="M112 174 l10 0 l-5 8z" fill="${a.balloon}"/>`;
    },
    card() {
      return `<rect x="55" y="90" width="124" height="150" rx="6" fill="#fbf7f2" stroke="#e5d9c8" transform="rotate(-6 117 165)"/>
        <rect x="62" y="85" width="124" height="150" rx="6" fill="#fff" stroke="#e5d9c8"/>
        ${rose(124, 125, 16, P().blush)}
        ${[165, 180, 195].map((y, i) => `<rect x="${86 + i * 6}" y="${y}" width="${76 - i * 12}" height="4" rx="2" fill="#d9c9b5"/>`).join("")}`;
    },
    teddy() {
      const b = "#b5835a", l = "#d9b48f";
      return `<circle cx="85" cy="85" r="20" fill="${b}"/><circle cx="149" cy="85" r="20" fill="${b}"/>
        <circle cx="85" cy="85" r="10" fill="${l}"/><circle cx="149" cy="85" r="10" fill="${l}"/>
        <ellipse cx="117" cy="200" rx="52" ry="50" fill="${b}"/><ellipse cx="117" cy="208" rx="30" ry="30" fill="${l}"/>
        <circle cx="117" cy="115" r="45" fill="${b}"/><ellipse cx="117" cy="130" rx="20" ry="15" fill="${l}"/>
        <circle cx="100" cy="108" r="5" fill="#2a1a10"/><circle cx="134" cy="108" r="5" fill="#2a1a10"/>
        <ellipse cx="117" cy="124" rx="7" ry="5" fill="#2a1a10"/>
        <path d="M95 158 L117 168 L139 158 L139 176 L117 168 L95 176Z" fill="#d2244f"/>`;
    }
  };

  window.productArt = function (p) {
    if (p.image) return `<img src="${p.image}" alt="${p.name}" loading="lazy">`;
    const cat = (window.CATEGORIES.find(c => c.id === p.cats[0]) || {}).tone || "#f4ece1";
    const g = bg(cat);
    const fn = shapes[p.art.type] || shapes.bouquet;
    return `<svg viewBox="0 0 234 280" role="img" aria-label="${p.name}" preserveAspectRatio="xMidYMid slice">
      <defs>${g.defs}</defs><rect width="234" height="280" fill="url(#${g.id})"/>
      <ellipse cx="117" cy="262" rx="80" ry="8" fill="#000" opacity=".06"/>
      ${fn(p.art)}</svg>`;
  };
  window.roseIcon = (r = 14) => `<svg viewBox="-20 -20 40 40" width="${r * 2}" height="${r * 2}">${rose(0, 0, 18, P().red)}</svg>`;
})();
