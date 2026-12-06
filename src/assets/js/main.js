/* =========================================================================
  FULL LIFE EXPEDITION, interactions
  Lightweight vanilla JS · respects prefers-reduced-motion
  ========================================================================= */
(function () {
 "use strict";
 document.documentElement.classList.add("js");
 const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

 /* --- 1. Nav: scrolled state + dark/light switch over hero --- */
 const nav = document.querySelector(".nav");
 const hero = document.querySelector("[data-dark-hero]");
 if (nav) {
  const onScroll = () => {
   const scrolled = window.scrollY > 24;
   nav.classList.toggle("is-scrolled", scrolled);
   if (hero) {
    const past = window.scrollY > hero.offsetHeight - 90;
    nav.classList.toggle("on-dark", !past);
   }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
 }

 /* --- 2. Mobile menu --- */
 const burger = document.querySelector(".nav__burger");
 if (burger) {
  const toggle = (open) => {
   const isOpen = open ?? !document.body.classList.contains("menu-open");
   document.body.classList.toggle("menu-open", isOpen);
   burger.setAttribute("aria-expanded", String(isOpen));
  };
  burger.addEventListener("click", () => toggle());
  document.querySelectorAll(".nav__panel a").forEach((a) =>
   a.addEventListener("click", () => toggle(false))
  );
  document.addEventListener("keydown", (e) => {
   if (e.key === "Escape") toggle(false);
  });
 }

 /* --- 3. Scroll reveal --- */
 const reveal = document.querySelectorAll("[data-reveal]");
 if (reveal.length && !reduceMotion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
   (entries) => {
    entries.forEach((entry) => {
     if (entry.isIntersecting) {
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
     }
    });
   },
   { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  reveal.forEach((el) => io.observe(el));
 } else {
  reveal.forEach((el) => el.classList.add("is-in"));
 }

 /* --- 4. Essay archive filters (query [data-cat] live so auto-injected items filter too) --- */
 const filters = document.querySelectorAll("[data-filter]");
 if (filters.length) {
  filters.forEach((btn) => {
   btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const f = btn.getAttribute("data-filter");
    document.querySelectorAll("[data-cat]").forEach((it) => {
     const match = f === "all" || it.getAttribute("data-cat") === f;
     it.classList.toggle("is-hidden", !match);
    });
   });
  });
 }

 /* --- 5. Newsletter (demo, no backend) --- */
 document.querySelectorAll("[data-newsletter]").forEach((form) => {
  form.addEventListener("submit", (e) => {
   e.preventDefault();
   const input = form.querySelector("input");
   const note = form.parentElement.querySelector("[data-form-note]");
   if (input && input.value.includes("@")) {
    if (note) note.textContent = "Thank you, please confirm via the link in your inbox.";
    input.value = "";
   } else if (note) {
    note.textContent = "Please enter a valid email address.";
   }
  });
 });

 /* --- 6. Hero constellation (soft tech magic) --- */
 const canvas = document.querySelector("[data-constellation]");
 if (canvas && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  let w, h, dpr, nodes, raf;
  const COUNT = 26;

  // deterministic-ish pseudo random (no Math.random dependency at module load issue)
  let seed = 7;
  const rnd = () => {
   seed = (seed * 9301 + 49297) % 233280;
   return seed / 233280;
  };

  const init = () => {
   dpr = Math.min(window.devicePixelRatio || 1, 2);
   w = canvas.clientWidth;
   h = canvas.clientHeight;
   canvas.width = w * dpr;
   canvas.height = h * dpr;
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
   nodes = Array.from({ length: COUNT }, () => ({
    x: rnd() * w,
    y: rnd() * h,
    vx: (rnd() - 0.5) * 0.18,
    vy: (rnd() - 0.5) * 0.18,
    r: rnd() * 1.6 + 0.6,
   }));
  };

  const draw = () => {
   ctx.clearRect(0, 0, w, h);
   for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    a.x += a.vx; a.y += a.vy;
    if (a.x < 0 || a.x > w) a.vx *= -1;
    if (a.y < 0 || a.y > h) a.vy *= -1;
    for (let j = i + 1; j < nodes.length; j++) {
     const b = nodes[j];
     const dx = a.x - b.x, dy = a.y - b.y;
     const dist = Math.hypot(dx, dy);
     if (dist < 130) {
      ctx.strokeStyle = `rgba(198,164,93,${(1 - dist / 130) * 0.28})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
     }
    }
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(232,201,130,0.65)";
    ctx.fill();
   }
   raf = requestAnimationFrame(draw);
  };

  init();
  draw();
  let to;
  window.addEventListener("resize", () => {
   clearTimeout(to);
   to = setTimeout(() => { cancelAnimationFrame(raf); init(); draw(); }, 180);
  });
 }

 /* --- 6b. Scroll-expand showcase (scroll-driven, no hijack) --- */
  const sxp = document.querySelector("[data-sxp]");
  if (sxp && !reduceMotion) {
    const media = sxp.querySelector("[data-sxp-media]");
    const bg = sxp.querySelector("[data-sxp-bg]");
    const w1 = sxp.querySelector("[data-sxp-w1]");
    const w2 = sxp.querySelector("[data-sxp-w2]");
    const hint = sxp.querySelector("[data-sxp-hint]");

    const update = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const mobile = vw < 768;
      const total = sxp.offsetHeight - vh;
      const scrolled = Math.min(Math.max(-sxp.getBoundingClientRect().top, 0), total);
      const p = total > 0 ? scrolled / total : 0;

      const sW = mobile ? 0.82 : 0.44, eW = mobile ? 0.96 : 0.95;
      const sH = mobile ? 0.34 : 0.46, eH = mobile ? 0.80 : 0.86;
      if (media) {
        media.style.width = (sW + (eW - sW) * p) * vw + "px";
        media.style.height = (sH + (eH - sH) * p) * vh + "px";
        media.style.borderRadius = (16 - 8 * p) + "px";
      }
      if (bg) bg.style.opacity = String(1 - p * 0.85);
      const tx = p * (mobile ? 0.26 : 0.16) * vw;
      if (w1) w1.style.transform = "translateX(" + (-tx) + "px)";
      if (w2) w2.style.transform = "translateX(" + tx + "px)";
      if (hint) hint.style.opacity = String(Math.max(0, 1 - p * 1.6));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

 /* --- 6c. Substack auto-feed (home "Latest" + "Featured" + Essays archive) ---
    Progressive enhancement over a hand-written static fallback that stays as the
    SEO snapshot and the offline/feed-down view. Two box types:

      Whole publication (completeness):
        <div data-substack-feed="…/feed" data-feed-render="post" data-feed-count="3">…fallback…</div>

      Merged across sections (accurate category tags + working archive filters):
        <div data-substack-sections="AI:385730,Systems:385726,Science:385729,Life Design:385728"
             data-feed-render="essay|archive|post" data-feed-count="5"
             data-feed-covers="a.jpg,b.jpg">…fallback…</div>

    Renderers: post (.sub-post), essay (.essay-card, cycles covers), archive (.archive-item + data-cat).
    All fetches go through the same-origin proxy (Cloudflare Pages Function). */
  (function () {
    const singleBoxes = Array.from(document.querySelectorAll("[data-substack-feed]"));
    const sectionBoxes = Array.from(document.querySelectorAll("[data-substack-sections]"));
    if (!singleBoxes.length && !sectionBoxes.length) return;

    const esc = (s) => (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const fmt = (d) => { try { return new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric" }); } catch (e) { return ""; } };
    const excerpt = (html, n) => {
      const tmp = document.createElement("div");
      tmp.innerHTML = html || "";
      let t = (tmp.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length > n) t = t.slice(0, n).replace(/\s+\S*$/, "") + "…";
      return t;
    };
    const catSlug = (c) => (c || "").toLowerCase().replace(" design", "").replace(/\s+/g, "");

    // Fetch each endpoint at most once per page load.
    const cache = new Map();
    const getItems = (endpoint) => {
      if (!cache.has(endpoint)) {
        cache.set(endpoint, fetch(endpoint)
          .then((r) => (r.ok ? r.text() : Promise.reject()))
          .then((xml) => Array.from(new DOMParser().parseFromString(xml, "text/xml").querySelectorAll("item")))
          .catch(() => null));
      }
      return cache.get(endpoint);
    };

    const parseItem = (it, cat) => ({
      title: ((it.querySelector("title") || {}).textContent || "").trim(),
      link: ((it.querySelector("link") || {}).textContent || "").trim(),
      date: (it.querySelector("pubDate") || {}).textContent || "",
      excerpt: excerpt((it.querySelector("description") || {}).textContent || "", 150),
      cat: (cat || ((it.querySelector("category") || {}).textContent || "").trim() || "Essay"),
    });

    const renderPost = (p) =>
      '<a class="sub-post" href="' + esc(p.link) + '" target="_blank" rel="noopener">' +
      '<span class="sub-post__cat">' + esc(p.cat) + '</span>' +
      '<h4>' + esc(p.title) + '</h4>' +
      '<span>' + fmt(p.date) + ' · Read on Substack</span></a>';

    const renderEssay = (p, i, covers) => {
      const feature = i === 0;
      const cover = covers.length ? covers[i % covers.length] : "";
      const art = cover
        ? '<div class="essay-card__' + (feature ? "art" : "cover") + '"><img src="' + esc(cover) + '" alt="" loading="lazy" /></div>'
        : "";
      const body =
        '<span class="essay-card__cat">' + esc(p.cat) + '</span>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p>' + esc(p.excerpt) + '</p>' +
        '<div class="essay-card__meta"><span>' + fmt(p.date) + ' · Read on Substack</span><span class="arrow" aria-hidden="true">→</span></div>';
      const inner = feature ? art + '<div class="essay-card__body">' + body + '</div>' : art + body;
      return '<a class="essay-card' + (feature ? " essay-card--feature" : "") + '" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + inner + '</a>';
    };

    const renderArchive = (p) =>
      '<a class="archive-item" href="' + esc(p.link) + '" target="_blank" rel="noopener" data-cat="' + esc(catSlug(p.cat)) + '">' +
      '<span class="archive-item__date">' + fmt(p.date) + '</span>' +
      '<span class="archive-item__main"><span class="archive-item__cat">' + esc(p.cat) + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt) + '</p></span>' +
      '<span class="archive-item__read">Substack ↗</span></a>';

    const fill = (box, posts) => {
      const render = box.dataset.feedRender || "post";
      const count = parseInt(box.dataset.feedCount || "3", 10);
      const covers = (box.dataset.feedCovers || "").split(",").map((s) => s.trim()).filter(Boolean);
      const list = posts.filter((p) => p.title && p.link).slice(0, count);
      if (!list.length) return;
      let html;
      if (render === "essay") html = list.map((p, i) => renderEssay(p, i, covers)).join("");
      else if (render === "archive") html = list.map(renderArchive).join("");
      else html = list.map(renderPost).join("");
      if (html) box.innerHTML = html;
    };

    // Whole-publication boxes
    singleBoxes.forEach((box) => {
      const feed = box.dataset.substackFeed || "";
      let endpoint = "/substack-feed";
      const sec = feed.match(/[?&]sectionId=(\d+)/);
      if (sec) endpoint += "?sectionId=" + sec[1];
      const fallbackCat = box.dataset.feedCat || "";
      getItems(endpoint).then((items) => {
        if (items && items.length) fill(box, items.map((it) => parseItem(it, fallbackCat)));
      });
    });

    // Section-merged boxes (accurate categories)
    sectionBoxes.forEach((box) => {
      const map = (box.dataset.substackSections || "").split(",").map((pair) => {
        const idx = pair.lastIndexOf(":");
        return idx > 0 ? { label: pair.slice(0, idx).trim(), id: pair.slice(idx + 1).trim() } : null;
      }).filter((x) => x && /^\d+$/.test(x.id));
      if (!map.length) return;
      Promise.all(map.map((s) =>
        getItems("/substack-feed?sectionId=" + s.id).then((items) => (items || []).map((it) => parseItem(it, s.label)))
      )).then((lists) => {
        const seen = new Set();
        const merged = [];
        lists.flat().forEach((p) => { if (p.link && !seen.has(p.link)) { seen.add(p.link); merged.push(p); } });
        merged.sort((a, b) => new Date(b.date) - new Date(a.date));
        fill(box, merged);
      });
    });
  })();

 /* --- 7. Current year in footer --- */
 document.querySelectorAll("[data-year]").forEach((el) => {
  // static fallback; updated at runtime
  el.textContent = new Date().getFullYear();
 });
})();
