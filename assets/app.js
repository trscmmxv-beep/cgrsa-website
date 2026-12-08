/* CGRSA site behaviour: renders the lists in data.js. No need to edit. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (n) => String(n || "?").trim().split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).map((w) => w[0]).join("").slice(0, 4).toUpperCase() || "?";
  const tba = (v) => (v ? esc(v) : '<span class="tbd">To be announced</span>');
  const img = (src, alt, fallback) => src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${esc(fallback)}'}))">` : `<span>${esc(fallback)}</span>`;
  const person = (p) => `<div class="person"><div class="ph">${img(p.photo, p.name, initials(p.name))}</div><div><b>${tba(p.name)}</b><small>${esc(p.role || p.post || p.discipline || "")}</small></div></div>`;

  window.CGRSA_READY = true;
  // header: shadow once the page is scrolled
  const HD = $(".hd");
  if (HD) { const sc = () => HD.classList.toggle("scrolled", window.scrollY > 40); sc(); window.addEventListener("scroll", sc, { passive: true }); }
  // mobile menu
  const MB = $(".menu-btn, .hd-burger"), MN = $("#site-menu");
  if (MB && MN) {
    const set = (open) => { MN.classList.toggle("open", open); MB.setAttribute("aria-expanded", open ? "true" : "false"); };
    MB.addEventListener("click", () => set(!MN.classList.contains("open")));
    MN.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && MN.classList.contains("open")) { set(false); MB.focus(); } });
  }
  // hero video: only on larger screens, without Save-Data or reduced motion
  const HV = document.querySelector("video[data-src]"), TEAM = !!document.querySelector(".hero.has-team");
  const loadHV = () => { if (!HV.src) { HV.src = HV.dataset.src; HV.preload = "auto"; } const pl = HV.play(); if (pl && pl.catch) pl.catch(() => {}); };
  if (HV && (TEAM || matchMedia("(min-width:961px)").matches) && !matchMedia("(prefers-reduced-motion: reduce)").matches && !(navigator.connection && navigator.connection.saveData)) loadHV();
  // video cards (rink / team videos): load when in view, pause when out of view; tabs and a sound button
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);
  document.querySelectorAll(".hr-frame").forEach((fr) => {
    const vids = [...fr.querySelectorAll("video[data-rink]")]; if (!vids.length) return;
    const cur = () => vids.find((v) => v.classList.contains("on")) || vids[0];
    const go = (v) => { if (!v.src) v.src = v.dataset.rink; const pl = v.play(); if (pl && pl.catch) pl.catch(() => {}); };
    let seen = false;
    if ("IntersectionObserver" in window && !STILL) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) go(cur()); else vids.forEach((v) => v.pause()); }), { threshold: 0.2 }).observe(fr);
    const snd = fr.querySelector(".hr-sound"), cap = fr.querySelector(".hr-cap");
    const label = () => { if (snd) { const on = !cur().muted; snd.setAttribute("aria-pressed", String(on)); snd.innerHTML = on ? '<span aria-hidden="true">🔊</span> Sound on' : '<span aria-hidden="true">🔇</span> Sound'; } };
    if (snd) snd.addEventListener("click", () => { const v = cur(), m = !v.muted; document.querySelectorAll("video").forEach((x) => (x.muted = true)); document.querySelectorAll(".hr-sound").forEach((x) => { x.setAttribute("aria-pressed", "false"); x.innerHTML = '<span aria-hidden="true">🔇</span> Sound'; }); v.muted = m; if (!m) v.currentTime = 0; go(v); label(); });
    fr.querySelectorAll(".hr-tabs button").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.tab, wasOn = !cur().muted;
      fr.querySelectorAll(".hr-tabs button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", String(x === b)); });
      vids.forEach((v, j) => { v.classList.toggle("on", j === i); if (j !== i) { v.pause(); v.muted = true; } });
      const v = vids[i]; v.muted = !wasOn; v.currentTime = 0; go(v); label();
      if (cap) { cap.querySelector(".hr-pill").textContent = v.dataset.pill; cap.querySelector("b").textContent = v.dataset.title; cap.querySelector("small").textContent = v.dataset.sub; }
    }));
  });
  // team video: tap for sound (plays from the start with the chant)
  const HS = document.querySelector(".ht-sound");
  if (HV && HS) HS.addEventListener("click", () => {
    HV.muted = !HV.muted; if (!HV.muted) HV.currentTime = 0; loadHV();
    HS.setAttribute("aria-pressed", String(!HV.muted));
    HS.innerHTML = HV.muted ? '<span aria-hidden="true">🔇</span> <span class="ht-tap">Tap for </span>sound' : '<span aria-hidden="true">🔊</span> Sound on';
  });
  // year + reveal
  document.querySelectorAll(".yr").forEach((e) => (e.textContent = new Date().getFullYear()));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
  const observe = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));

  // hero speed lines
  const L = $("#lines");
  if (L) for (let i = 0; i < 14; i++) { const s = document.createElement("span"); s.style.top = Math.random() * 100 + "%"; s.style.width = 80 + Math.random() * 220 + "px"; s.style.animationDelay = Math.random() * 3.2 + "s"; s.style.animationDuration = 2.2 + Math.random() * 2.5 + "s"; L.appendChild(s); }

  // hero slideshow: crossfade + alternate zoom in / zoom out
  const HB = $("#hero-bg");
  if (HB) {
    const slides = [...HB.querySelectorAll(".slide")];
    let i = 0;
    if (slides.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
      const prev = slides[i]; i = (i + 1) % slides.length; const next = slides[i];
      next.classList.toggle("zoom-out", i % 2 === 1);
      next.classList.add("on");
      setTimeout(() => prev.classList.remove("on", "zoom-out"), 1800);
    }, 6000);
  }

  // discipline heads
  const H = $("#heads");
  if (H && typeof DISCIPLINE_HEADS !== "undefined") H.innerHTML = DISCIPLINE_HEADS.map((h) => person({ ...h, role: h.discipline + " Head" })).join("");

  // ---------- directory cards (clubs and district bodies) ----------
  const digits = (p) => String(p || "").replace(/\D/g, "").replace(/^0+/, "");
  const intl = (p) => { const d = digits(p); return d.length === 10 ? "91" + d : d; };
  const IC = {
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/>',
    nav: '<path d="M3 11l18-8-8 18-2-8-8-2z"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M9 9.5c.5 2 2.2 3.8 4.5 4.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    camera: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2.8.2 5 2 5 5"/>',
    play: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    child: '<circle cx="12" cy="5.5" r="2.5"/><path d="M12 8.5v7M8 11h8M9.5 21l2.5-5.5 2.5 5.5"/>',
    whistle: '<circle cx="9" cy="14" r="5"/><path d="M12.5 10.5L20 6M14 4l6 2"/>',
    skate: '<path d="M5 4v9h12a3 3 0 0 1 3 3v0H5"/><circle cx="8" cy="19" r="1.8"/><circle cx="16" cy="19" r="1.8"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
  const mapsLink = (o) => o.map || (o.address ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(o.name + ", " + o.address) : "");
  const mapEmbed = (o) => o.address ? `<div class="dir-map"><iframe title="Map: ${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(o.mapQuery || o.name + ", " + o.address)}&z=15&output=embed"></iframe><a class="dir-map-open" href="${esc(mapsLink(o))}" target="_blank" rel="noopener">${svg("nav")} Open in Google Maps</a></div>` : "";
  const waText = (o) => encodeURIComponent(`Hello ${o.contact || o.name}, I found you on cgskate.com (CGRSA). I would like to know about skating classes.`);
  const actions = (o, kind) => {
    const a = [];
    const wa = o.whatsapp || o.phone;
    if (wa) a.push(`<a class="act act-wa" href="https://wa.me/${intl(wa)}?text=${waText(o)}" target="_blank" rel="noopener">${svg("chat")}<span>WhatsApp</span></a>`);
    if (o.phone) a.push(`<a class="act act-call" href="tel:+${intl(o.phone)}">${svg("phone")}<span>Call</span></a>`);
    const m = mapsLink(o); if (m) a.push(`<a class="act act-map" href="${esc(m)}" target="_blank" rel="noopener">${svg("nav")}<span>Directions</span></a>`);
    if (o.email) a.push(`<a class="act act-mail" href="mailto:${esc(o.email)}">${svg("mail")}<span>Email</span></a>`);
    if (!a.length) return `<div class="dir-soon"><span>Contact details coming soon.</span></div>`;
    return `<div class="dir-actions">${a.join("")}</div>`;
  };
  const socials = (o) => {
    const s = [["website", "globe", "Website"], ["instagram", "camera", "Instagram"], ["facebook", "people", "Facebook"], ["youtube", "play", "YouTube"]].filter(([k]) => o[k]);
    return s.length ? `<div class="dir-social">${s.map(([k, i, l]) => `<a href="${esc(o[k])}" target="_blank" rel="noopener" aria-label="${esc(o.name)} on ${l}" title="${l}">${svg(i)}<span>${l}</span></a>`).join("")}</div>` : "";
  };
  const row = (icon, label, val) => (val ? `<div class="dir-row">${svg(icon)}<div><small>${label}</small><span>${val}</span></div></div>` : "");
  const chips = (arr) => (arr && arr.length ? `<div class="dir-chips">${arr.map((d) => `<span>${esc(d)}</span>`).join("")}</div>` : "");
  const clubCard = (c) => `
    <article class="dir-card reveal" id="club-${esc(String(c.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"))}">
      <div class="dir-head">
        <div class="dir-logo">${img(c.logo, c.name + " logo", initials(c.name))}</div>
        <div class="dir-title"><div class="dir-tags">${c.district ? `<span class="tag">${svg("pin")}${esc(c.area ? c.area + ", " : "")}${esc(c.district)}</span>` : ""}${c.since ? `<span class="tag tag-soft">Affiliated since ${esc(c.since)}</span>` : ""}</div>
          <h3>${esc(c.name)}</h3>${chips(c.disciplines)}</div>
      </div>
      <div class="dir-body">
        ${row("pin", "Rink / venue", esc(c.address || c.venue || ""))}
        ${row("clock", "Training", esc(c.timings || ""))}
        ${row("child", "Ages", esc(c.ages || ""))}
        ${row("whistle", "Head coach", esc(c.headCoach || c.contact || ""))}
      </div>
      ${mapEmbed(c)}
      ${actions(c, "club")}
      ${socials(c)}
    </article>`;
  const bearer = (p) => `<div class="dir-person"><div class="ph">${img(p.photo, p.name, initials(p.name))}</div><div><small>${esc(p.post || p.role || "")}</small><b>${tba(p.name)}</b>
      ${p.phone ? `<span class="dir-mini"><a href="https://wa.me/${intl(p.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(p.name)}">${svg("chat")}</a><a href="tel:+${intl(p.phone)}" aria-label="Call ${esc(p.name)}">${svg("phone")}</a></span>` : ""}</div></div>`;
  const districtCard = (d) => {
    const n = (typeof CLUBS !== "undefined" ? CLUBS : []).filter((c) => c.district === d.district).length;
    const find = (re) => (d.bearers || []).find((p) => re.test(p.post || ""));
    const heads = [["President", find(/^president/i)], ["General Secretary", find(/general\s*secretary|^secretary/i)]].filter(([, p]) => p && p.name);
    const a = [], m = mapsLink(d);
    if (m) a.push(`<a class="act act-map" href="${esc(m)}" target="_blank" rel="noopener">${svg("nav")}<span>Directions</span></a>`);
    if (d.email) a.push(`<a class="act act-mail" href="mailto:${esc(d.email)}">${svg("mail")}<span>Email</span></a>`);
    const soc = [["instagram", "camera", "Instagram"], ["facebook", "people", "Facebook"]].filter(([k]) => d[k]);
    return `
    <article class="dir-card reveal" id="district-${esc(String(d.district).toLowerCase().replace(/[^a-z0-9]+/g, "-"))}">
      <div class="dir-head">
        <div class="dir-logo round">${img(d.logo, d.name + " logo", initials(d.name))}</div>
        <div class="dir-title"><div class="dir-tags"><span class="tag">${svg("pin")}${esc(d.district)} District</span>${n ? `<a class="tag tag-soft" href="/clubs?district=${encodeURIComponent(d.district)}">${n} club${n === 1 ? "" : "s"} →</a>` : ""}</div>
          <h3>${esc(d.name)}</h3></div>
      </div>
      ${heads.length ? `<div class="dir-heads">${heads.map(([post, p]) => `<div class="dir-president"><div class="ph">${img(p.photo, p.name, initials(p.name))}</div><div><small>${post}</small><b>${esc(p.name)}</b></div></div>`).join("")}</div>` : ""}
      ${a.length ? `<div class="dir-actions">${a.join("")}</div>` : ""}
      ${soc.length ? `<div class="dir-social">${soc.map(([k, i, l]) => `<a href="${esc(d[k])}" target="_blank" rel="noopener" aria-label="${esc(d.name)} on ${l}" title="${l}">${svg(i)}<span>${l}</span></a>`).join("")}</div>` : ""}
    </article>`;
  };

  // districts
  const D = $("#districts");
  if (D && typeof DISTRICTS !== "undefined") { D.className = "dir-grid"; D.innerHTML = DISTRICTS.map(districtCard).join(""); }

  // clubs: search + district filter (?district=Durg works as a link)
  const C = $("#clubs");
  if (C && typeof CLUBS !== "undefined") {
    C.className = "dir-grid";
    const F = $("#club-filter");
    const dists = [...new Set(CLUBS.map((c) => c.district).filter(Boolean))].sort();
    let dist = new URLSearchParams(location.search).get("district") || "", q = "";
    if (!dists.includes(dist)) dist = "";
    const draw = () => {
      const t = q.trim().toLowerCase();
      const list = CLUBS.filter((c) => (!dist || c.district === dist) && (!t || [c.name, c.district, c.area, c.address, c.headCoach].join(" ").toLowerCase().includes(t)));
      C.innerHTML = list.length ? list.map(clubCard).join("") : `<div class="empty" style="grid-column:1/-1">No club found${dist ? " in " + esc(dist) : ""}. Is your club affiliated with CGRSA? <a href="/join#club" style="color:var(--saffron-2)">Send your club details</a>.</div>`;
      const cnt = $("#club-count"); if (cnt) cnt.textContent = `${list.length} club${list.length === 1 ? "" : "s"} listed${dist ? " in " + dist : ""}`;
      observe();
    };
    if (F) {
      F.className = "dir-toolbar";
      F.innerHTML = `<label class="dir-search">${svg("pin")}<input type="search" placeholder="Search by club, area or coach" aria-label="Search clubs"></label>
        <div class="filter" role="group" aria-label="Filter by district">${['<button data-d="">All districts</button>', ...dists.map((d) => `<button data-d="${esc(d)}">${esc(d)}</button>`)].join("")}</div>
        <p class="dir-count" id="club-count" aria-live="polite"></p>`;
      const set = () => F.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.d === dist));
      F.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; dist = b.dataset.d; set(); draw(); };
      F.querySelector("input").oninput = (e) => { q = e.target.value; draw(); };
      set();
    }
    draw();
  }

  // coaches grid
  const CO = $("#coaches");
  if (CO && typeof COACHES !== "undefined") CO.innerHTML = COACHES.map((c, i) => `
    <div class="coach reveal">
      <div class="coach-ph"><img src="${esc(c.photo)}" alt="${esc(c.name || "Coach " + (i + 1))}" loading="lazy"></div>
      <h4>${c.name ? esc(c.name) : `<span class="tbd" style="font-size:.95rem">Coach ${i + 1}</span>`}</h4>
      <span class="coach-role">${esc(c.role || "Coach")}</span>${c.area ? `<small>📍 ${esc(c.area)}</small>` : ""}${c.club ? `<small>${esc(c.club)}</small>` : ""}
    </div>`).join("");

  // gallery (full page + home teaser)
  const G = $("#gallery");
  if (G && typeof GALLERY !== "undefined") {
    const limit = +G.dataset.limit || 0;
    const evs = GALLERY.filter((e) => !limit || e.photos.length).slice(0, limit || undefined);
    G.innerHTML = evs.map((e) => `
      <div class="gal-event reveal">
        <div class="gal-head"><h3>${esc(e.title)}</h3>${e.year ? `<span class="tag">${esc(e.year)}</span>` : ""}</div>
        ${e.photos.length ? `<div class="gal-grid">${e.photos.slice(0, 4).map((p, i) => `<button data-src="assets/gallery/${esc(p)}" aria-label="Open photo ${i + 1} of ${esc(e.title)}"><img src="assets/gallery/${esc(p)}" alt="${esc(e.title)} ${esc(e.year || "")}, photo ${i + 1}" loading="lazy"></button>`).join("")}</div>` : `<div class="empty">Photos are being added.</div>`}
      </div>`).join("");
    const LB = $("#lightbox");
    G.onclick = (e) => { const b = e.target.closest("button[data-src]"); if (!b || !LB) return; LB.querySelector("img").src = b.dataset.src; LB.classList.add("open"); };
    if (LB) { LB.onclick = () => LB.classList.remove("open"); document.addEventListener("keydown", (e) => e.key === "Escape" && LB.classList.remove("open")); }
  }

  // results
  const RS = $("#results");
  if (RS && typeof RESULTS !== "undefined") {
    const AG = ["06 TO 08","08 TO 10","10 TO 12","12 TO 15","15 TO 18","ABOVE 18"];
    const ageLabel = (a) => a.startsWith("ABOVE") ? "Above 18 years" : a.split(" TO ").map(Number).join(" to ") + " years";
    const M = { 5: ["g", "Gold"], 3: ["s", "Silver"], 1: ["b", "Bronze"] };
    const table = (k, d) => AG.flatMap((a) => ["Boys", "Girls"].map((g) => {
      const rows = d.rows.filter((r) => r.age === a && r.gender === g);
      if (!rows.length) return "";
      return `<div class="res-group"><h4>${g} · ${ageLabel(a)} <small>${rows.length} skater${rows.length === 1 ? "" : "s"}</small></h4><div class="res-scroll"><table class="res-table"><thead><tr><th>#</th><th class="l">Skater name</th>${d.races.map((r) => `<th>${esc(r)}</th>`).join("")}<th>Total points</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td class="l">${esc(r.name)}</td>${r.pts.map((p) => M[p] ? `<td><span class="medal ${M[p][0]}">${M[p][1]}</span></td>` : `<td class="res-dash">–</td>`).join("")}<td class="tot">${esc(r.total)}</td></tr>`).join("")}</tbody></table></div></div>`;
    })).join("");
    RS.innerHTML = RESULTS.map((ev, n) => `
      <div class="res-event reveal">
        <span class="tag">State Championship</span>
        <h2>${esc(ev.title)}</h2>
        <div class="res-meta"><span>📍 <b>Venue:</b> ${esc(ev.venue)}</span><span>📅 <b>Dates:</b> ${esc(ev.dates)}</span><span>🛼 <b>${ev.data.Quad.rows.length}</b> quad · <b>${ev.data.Inline.rows.length}</b> inline skaters</span></div>
        <div class="res-actions">${Object.entries(ev.pdfs).map(([k, f]) => `<a class="btn btn-primary" href="${esc(f)}" target="_blank" rel="noopener">${k} Results (PDF) ↓</a>`).join("")}</div>
        <div class="tabs" data-ev="${n}">${Object.keys(ev.data).map((k, i) => `<button class="${i ? "" : "on"}" data-k="${k}">${k} Results</button>`).join("")}</div>
        ${Object.entries(ev.data).map(([k, d], i) => `<div class="tabpane${i ? "" : " on"}" data-ev="${n}" data-k="${k}">${table(k, d)}</div>`).join("")}
        <div class="res-legend">Points: <span class="medal g">Gold</span> = 5 <span class="medal s">Silver</span> = 3 <span class="medal b">Bronze</span> = 1</div>
      </div>`).join("");
    RS.addEventListener("click", (e) => { const b = e.target.closest(".tabs button"); if (!b) return; const n = b.parentElement.dataset.ev;
      b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      RS.querySelectorAll(`.tabpane[data-ev="${n}"]`).forEach((p) => p.classList.toggle("on", p.dataset.k === b.dataset.k)); });
  }

  // careers
  const O = $("#openings");
  if (O && typeof OPENINGS !== "undefined") O.innerHTML = OPENINGS.length
    ? `<table class="careers"><thead><tr><th>Role</th><th>Location</th><th>Type</th><th>Apply by</th><th></th></tr></thead><tbody>${OPENINGS.map((o) => `<tr><td><b>${esc(o.role)}</b>${o.details ? `<br><small class="tbd">${esc(o.details)}</small>` : ""}</td><td>${esc(o.location)}</td><td>${esc(o.type)}</td><td>${esc(o.lastDate)}</td><td><a class="btn btn-ghost" style="padding:8px 16px" href="mailto:cgsrsa@gmail.com?subject=${encodeURIComponent("Application: " + o.role)}">Apply</a></td></tr>`).join("")}</tbody></table>`
    : `<div class="empty">There are no openings right now. Send your CV to <a href="mailto:cgsrsa@gmail.com?subject=Career%20interest" style="color:var(--saffron-2)">cgsrsa@gmail.com</a> and we'll contact you when a role opens.</div>`;

  // join tabs
  const T = $("#join-tabs");
  if (T) {
    const show = (id) => { T.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.t === id)); document.querySelectorAll(".tabpane").forEach((p) => p.classList.toggle("on", p.id === id)); };
    T.onclick = (e) => { const b = e.target.closest("button"); if (b) { show(b.dataset.t); history.replaceState(null, "", "#" + b.dataset.t); } };
    show(["club", "coach", "district"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "club");
  }
  // application forms → prefilled email to CGRSA office
  document.querySelectorAll("form.apply").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const lines = [...new FormData(f).entries()].map(([k, v]) => `${k}: ${v}`);
    const subj = `${f.dataset.kind} affiliation application`;
    location.href = `mailto:cgsrsa@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join("\n") + "\n\n(Please attach the documents listed on the website.)")}`;
  }));

  observe();
})();
