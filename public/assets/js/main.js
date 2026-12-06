/* ==========================================================================
   Mercy Seat Chapel — shared site script
   - SITE: contact details and links for the scripts below (a copy of the dashboard's
     Site Settings, kept up to date by `npm run content`)
   - Small, scoped interactions: menus, search, hero slider, tabs, video player,
     scroll-reveal animations, demo form handling
   The header, footer and page content arrive complete from the build (Astro).
   ========================================================================== */

// Fixed details (not managed in the dashboard)
const SITE_FIXED = {
  name: "Mercy Seat Chapel",
  logo: "assets/images/mercy-seat-logo-white.png",       // white logo: header, mobile menu, footer and any blue background
  logoOnLight: "assets/images/mercy-seat-logo-blue.png", // blue logo: light backgrounds inside pages (<img data-site="logo-on-light">)
  website: "https://www.mercyseatchapel.org",
  dashboardUrl: "https://crm.mercyseatchapel.org/",
  // The church's position on Google Maps (latitude,longitude), where the map "zoom in" on the Contact and
  // Plan a Visit pages heads (initMapZoom). Update it together with the address if the church moves.
  mapCenter: "39.1448497,-77.1731099",
  // Service windows (church time, Eastern): during these, Watch Live shows YouTube's own "whatever the
  // channel is streaming now" player, so it goes live with the stream even if no website update has run.
  // Outside them it shows the stream the build picked (liveVideoId). Days: Sun Mon Tue Wed Thu Fri Sat.
  // Change them here if service times change (24-hour "HH:MM"). Empty list [] = turned off.
  // The player starts as livePoster (a 16:9 picture) with "label" and a play button; pressing play loads YouTube's player.
  liveWindows: [
    { day: "Sun", from: "09:45", to: "13:30", label: "Sunday Service · 10:00 AM" },
    { day: "Tue", from: "19:15", to: "21:30", label: "Tuesday Service · 7:30 PM" } // Bible Study / Holy Communion
  ],
  livePoster: "assets/images/watch-live.jpg"
};

/* Contact details, service times, links and the Watch Live video are edited in the
   content dashboard (Site Settings). The block between the cms: markers is rewritten
   automatically when they are published; edit it by hand only if the dashboard isn't set up.
   Field notes: liveVideoId = the YouTube ID of the live broadcast for the Watch Live player
   ("" = whatever the channel is streaming at the time); youtubeLiveUrl always opens the
   channel's current (or next) live stream; "#" = link not set up yet. */
/* cms:site-settings */
const SITE_SETTINGS = {
  phone: "(301) 740-8118",
  phoneHref: "tel:+13017408118",
  prayerLine: "1 857 216 6700, code 860476",
  prayerLineHref: "tel:+18572166700,,860476#",
  email: "info@mercyseatchapel.org",
  address: "17604 Washington Grove Lane, Gaithersburg, MD 20877",
  mailingAddress: "P.O. Box 914, Washington Grove, MD 20880",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=17604+Washington+Grove+Lane+Gaithersburg+MD+20877",
  givingUrl: "https://msc.edgdmedia.com/giving/",
  appStoreUrl: "#",
  playStoreUrl: "#",
  youtubeChannelId: "UCVoCauuDqWoSh4fDPtVdt5g",
  liveVideoId: "Zg8AQ9CMOZ4",
  youtubeLiveUrl: "https://www.youtube.com/@MercySeatChapel/live",
  social: { youtube: "https://www.youtube.com/c/Mercyseatchapel", instagram: "https://www.instagram.com/mercyseatchapel/", facebook: "https://www.facebook.com/Mercyseatchapel/", twitter: "https://twitter.com/mercyseatchapel", tiktok: "https://www.tiktok.com/@mercyseatchapel" },
  times: [
    { label: "Sunday Service", time: "10:00 AM" },
    { label: "Bible Study (Tue)", time: "7:30 PM" },
    { label: "Holy Communion", time: "1st Tue · 7:30 PM" }
  ]
};
/* /cms:site-settings */

const SITE = { ...SITE_FIXED, ...SITE_SETTINGS };

/* The header, footer and contact details (data-site) are written into every page when the
 site is built (src/components/Header.astro, Footer.astro and src/lib/fill-site.js), so this
script only adds behaviour. SITE above is still used by the video players and forms. */

function initHeader() {
  const header = document.getElementById("site-header");
  const toTop = document.querySelector(".to-top");
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle("is-scrolled", y > 40);
    toTop && toTop.classList.toggle("is-visible", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Desktop dropdowns open on hover and keyboard focus (CSS); the top-level menu links go to their main page.
  // A menu without its own page (e.g. Connect) is a button: clicking/tapping it toggles its dropdown,
  // which touch screens need because they have no hover.
  document.querySelectorAll(".primary-nav button.nav-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", (e) => {
    document.querySelectorAll(".primary-nav .nav-item.is-open").forEach((item) => {
      if (item.contains(e.target)) return;
      item.classList.remove("is-open");
      item.querySelector("button.nav-link")?.setAttribute("aria-expanded", "false");
    });
  });

  // Mobile menu
  const menu = document.getElementById("mobile-menu");
  const toggle = document.querySelector(".nav-toggle");
  const close = document.querySelector(".mobile-close");
  if (!menu || !toggle) return;
  const setMenu = (open) => {
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    setTimeout(() => (open ? close : toggle).focus(), 60);
  };
  toggle.addEventListener("click", () => setMenu(true));
  close.addEventListener("click", () => setMenu(false));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.getElementById("site-search")?.classList.contains("is-open")) return; // Escape closes the search first
    if (menu.classList.contains("is-open")) setMenu(false);
    document.querySelectorAll(".primary-nav .nav-item.is-open").forEach((i) => { i.classList.remove("is-open"); i.querySelector("button.nav-link")?.setAttribute("aria-expanded", "false"); });
  });
  // Mobile accordion: one submenu open at a time; clicking an open one closes it.
  const groupButtons = menu.querySelectorAll(".m-group > button");
  groupButtons.forEach((b) => b.addEventListener("click", () => {
    const open = !b.parentElement.classList.contains("is-open");
    groupButtons.forEach((other) => {
      const isThis = other === b;
      other.parentElement.classList.toggle("is-open", isThis && open);
      other.setAttribute("aria-expanded", String(isThis && open));
    });
  }));
}

/* Site search: the header's search buttons open a panel that searches the text of
   every page linked from the header and footer, plus the pages listed in the panel's
   data-pages (the menu's "pages" lists and SEARCH_EXTRA_PAGES in src/data/site.js).
   Pages are read the first time the panel opens, so nothing needs updating when
   content changes. Needs the site served over http (as when hosted); opened straight
   from disk it shows a short notice instead. */
function initSearch() {
  const panel = document.getElementById("site-search");
  if (!panel) return;
  const input = panel.querySelector("input");
  const status = panel.querySelector(".search-panel__status");
  const list = panel.querySelector(".search-panel__results");
  const openers = document.querySelectorAll(".nav-search");
  let pages, opener, timer;
  // Search box in the mobile menu: Enter or its magnifier opens this panel with the words already typed in
  const menuForm = document.querySelector(".m-searchbar");
  menuForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const words = menuForm.querySelector("input").value.trim();
    input.value = words;
    setOpen(true, menuForm.querySelector("input"));
    if (words) search();
  });

  const setOpen = (open, btn) => {
    panel.classList.toggle("is-open", open);
    // Keep the page scroll locked if search was opened from the (still open) mobile menu
    document.body.classList.toggle("menu-open", open || !!document.querySelector(".mobile-menu.is-open"));
    openers.forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) { opener = btn; pages ||= loadPages(); setTimeout(() => input.focus(), 60); }
    else opener?.focus();
  };
  openers.forEach((b) => b.addEventListener("click", () => setOpen(true, b)));
  panel.querySelector(".search-panel__close").addEventListener("click", () => setOpen(false));
  panel.addEventListener("click", (e) => { if (e.target === panel) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("is-open")) setOpen(false); });
  panel.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 150); });

  async function loadPages() {
    const links = [...document.querySelectorAll(".site-header a[href], .site-footer a[href]")].map((a) => a.getAttribute("href").split("#")[0]);
    const extra = (panel.dataset.pages || "").split(/\s+/);
    const urls = [...new Set([...links, ...extra])].filter((h) => /^[\w-]+\.html$/.test(h));
    const found = await Promise.all(urls.map(async (url) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        const main = doc.querySelector("main");
        if (!main) return null;
        main.querySelectorAll("script, style, [aria-hidden='true']").forEach((n) => n.remove());
        const title = url === "index.html" ? "Home" : doc.title.split(" – ")[0].trim();
        // Join text pieces with spaces so separate blocks ("Service times" / "Sundays") don't run together
        const parts = [], walk = doc.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) parts.push(walk.currentNode.nodeValue);
        return { url, title, text: parts.join(" ").replace(/\s+/g, " ").replace(/ ([,.;:!?’”)])/g, "$1").trim() };
      } catch (e) { return null; }
    }));
    return found.filter(Boolean);
  }

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  async function search() {
    const q = input.value.trim();
    if (q.length < 2) { list.innerHTML = ""; status.textContent = ""; return; }
    const all = await pages;
    if (!all.length) { status.textContent = "Search works once the site is on a web server."; return; }
    const words = q.toLowerCase().split(/\s+/);
    // A page matches when every word appears in it; title matches rank first, then the exact phrase, then how often the words appear
    const phrase = words.join(" ");
    const hits = all.map((p) => {
      const text = p.text.toLowerCase(), title = p.title.toLowerCase();
      if (!words.every((w) => text.includes(w) || title.includes(w))) return null;
      const exact = text.indexOf(phrase);
      const score = words.reduce((n, w) => n + (title.includes(w) ? 50 : 0) + text.split(w).length - 1, exact >= 0 ? 30 : 0);
      return { p, score, at: exact >= 0 ? exact : text.indexOf(words[0]) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    status.textContent = hits.length ? `${hits.length} page${hits.length > 1 ? "s" : ""} found` : `No results for “${q}”`;
    const mark = new RegExp(`(${words.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    list.innerHTML = hits.map(({ p, at }) => {
      const start = Math.max(0, at - 60);
      const snippet = (start ? "…" : "") + p.text.slice(start, start + 170) + "…";
      return `<li><a href="${p.url}"><strong>${esc(p.title)}</strong><span>${esc(snippet).replace(mark, "<mark>$1</mark>")}</span></a></li>`;
    }).join("");
  }
}

/* Home hero: crossfading slider (photos + optional background video) with thumbnails.
   A slide with data-video-id plays that YouTube video muted; its
   background-image is the poster shown while loading or with reduced motion.
   data-video-start (seconds) sets where playback begins. The first slide's video
   loads straight away and the others shortly after the page has loaded.
   Each time a slide comes round its video restarts from data-video-start and
   plays for as long as the slide shows (data-duration), then pauses.
   data-duration (ms) overrides the default 6s per slide.
   .hero__text blocks (headline + lead) switch in step with the slides. */
function initHero() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const slides = [...hero.querySelectorAll(".hero__slide")];
  const thumbs = [...hero.querySelectorAll(".hero__thumb")];
  const texts = [...hero.querySelectorAll(".hero__text")];
  const bar = hero.querySelector(".hero__progress span");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // YouTube refuses to play ("Video player configuration error") without a referrer,
  // which a page opened straight from disk (file://) can't send — keep the poster there.
  const canEmbed = location.protocol.startsWith("http");
  // Every player is loaded once, then waits paused on its start frame; showing a
  // slide just presses play, so the video starts at once instead of loading each time.
  // Commands use YouTube's postMessage API (enablejsapi=1), no library needed.
  const YT = "https://www.youtube-nocookie.com";
  const cmd = (s, func, args = []) => s.querySelector("iframe")?.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), YT);
  const startOf = (s) => Number(s.dataset.videoStart) || 0;
  const loadVideo = (s) => {
    if (reduce || !canEmbed || !s.dataset.videoId || s.querySelector("iframe")) return;
    const id = s.dataset.videoId, origin = encodeURIComponent(location.origin);
    s.innerHTML = `<iframe src="${YT}/embed/${id}?autoplay=1&mute=1&start=${startOf(s)}&controls=0&disablekb=1&modestbranding=1&playsinline=1&rel=0&enablejsapi=1&origin=${origin}" title="Background video" tabindex="-1" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    const frame = s.querySelector("iframe");
    // Ask the player to report its state
    frame.addEventListener("load", () => frame.contentWindow.postMessage(JSON.stringify({ event: "listening" }), YT));
  };
  // A player reporting "playing" (state 1): if its slide is showing, fade the video in over
  // the photo; if it was preloaded in the background, park it paused on its start frame
  addEventListener("message", (e) => {
    if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || typeof e.data !== "string") return;
    let d; try { d = JSON.parse(e.data); } catch { return; }
    const state = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
    if (state !== 1) return;
    const s = slides.find((x) => x.querySelector("iframe")?.contentWindow === e.source);
    if (!s) return;
    s.classList.add("is-playing");
    if (!s.classList.contains("is-active")) { cmd(s, "pauseVideo"); cmd(s, "seekTo", [startOf(s), true]); }
  });
  if (slides.length < 2) { slides[0] && loadVideo(slides[0]); return; }
  // Once the page has loaded, warm up the other slides' players in the background
  addEventListener("load", () => setTimeout(() => slides.forEach(loadVideo), 1500));
  let i = 0, timer;
  const go = (n) => {
    const prev = slides[i];
    [slides, thumbs, texts].forEach((set) => set[i] && set[i].classList.remove("is-active"));
    texts[i] && texts[i].setAttribute("aria-hidden", "true");
    i = (n + slides.length) % slides.length;
    [slides, thumbs, texts].forEach((set) => set[i] && set[i].classList.add("is-active"));
    texts[i] && texts[i].removeAttribute("aria-hidden");
    // Park the slide we left on its start frame; play (or first load) the new one
    if (prev !== slides[i]) { cmd(prev, "pauseVideo"); cmd(prev, "seekTo", [startOf(prev), true]); }
    if (slides[i].querySelector("iframe")) { cmd(slides[i], "seekTo", [startOf(slides[i]), true]); cmd(slides[i], "playVideo"); }
    else loadVideo(slides[i]);
    const ms = Number(slides[i].dataset.duration) || 6000;
    if (bar) { bar.style.animationDuration = ms + "ms"; bar.classList.remove("run"); void bar.offsetWidth; if (!reduce) bar.classList.add("run"); }
    clearTimeout(timer); if (!reduce) timer = setTimeout(() => go(i + 1), ms);
  };
  thumbs.forEach((t, n) => t.addEventListener("click", () => go(n)));
  go(0);
}

/* Floating photo gallery: photos drift a little toward the mouse. The pointer only
   sets a target; one animation-frame loop eases each photo toward it (by its --depth),
   so the motion stays smooth instead of restarting on every mouse event. */
function initFloatGallery() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const RANGE = 16, EASE = 0.08; // max drift in px (× depth), follow speed per frame
  document.querySelectorAll("[data-float-gallery]").forEach((g) => {
    const items = [...g.querySelectorAll(".float-gallery__item")].map((el) => ({ el, depth: parseFloat(getComputedStyle(el).getPropertyValue("--depth")) || 1 }));
    let tx = 0, ty = 0, x = 0, y = 0, frame = 0;
    const tick = () => {
      x += (tx - x) * EASE; y += (ty - y) * EASE;
      items.forEach(({ el, depth }) => { el.style.translate = `${(x * depth * RANGE).toFixed(2)}px ${(y * depth * RANGE).toFixed(2)}px`; });
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(tick); };
    g.addEventListener("pointermove", (e) => {
      const r = g.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
      start();
    });
    g.addEventListener("pointerleave", () => { tx = 0; ty = 0; start(); });
  });
}

/* Photo gallery: turns the page's photo list into full-width rows that scroll endlessly
   (PHOTO_ROWS of them: left, right, left…; the CSS animation pauses on hover), plus a lightbox (<dialog>)
   with previous/next, arrow keys and swipe. Each row holds its photos twice so the loop is
   seamless; only the first row's first set is focusable/announced, so keyboard and
   screen-reader users meet each photo once. Without JavaScript the list shows as a grid. */
const PHOTO_ROWS = 1; // number of scrolling rows on the Gallery page
const ROW_SPEED = { fastest: 20, slowest: 160, apart: 25 }; // seconds per full loop, picked at random on each visit; rows differ by at least "apart"
function randomRowSpeeds() {
  const speeds = [];
  while (speeds.length < PHOTO_ROWS) {
    const s = Math.round(ROW_SPEED.fastest + Math.random() * (ROW_SPEED.slowest - ROW_SPEED.fastest));
    if (speeds.every((t) => Math.abs(t - s) >= ROW_SPEED.apart)) speeds.push(s);
  }
  return speeds;
}
function initGallery() {
  document.querySelectorAll("[data-gallery]").forEach((root) => {
    const photos = [...root.querySelectorAll(".gallery__item")].map((a) => ({ href: a.getAttribute("href"), src: a.querySelector("img").getAttribute("src"), alt: a.querySelector("img").alt }));
    if (!photos.length) return;
    const tile = (n, quiet) => `<a class="photo-rows__item" href="${escAttr(photos[n].href)}" data-index="${n}"${quiet ? ' tabindex="-1" aria-hidden="true"' : ""}><img src="${escAttr(photos[n].src)}" alt="${quiet ? "" : escAttr(photos[n].alt)}" loading="lazy" decoding="async"></a>`;
    const speeds = randomRowSpeeds();
    const rows = Array.from({ length: PHOTO_ROWS }, (_, r) => {
      // Each row gets its own random order on every visit (Fisher–Yates shuffle of the photo numbers)
      const order = photos.map((_, k) => k);
      for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
      const set = (quiet) => order.map((n) => tile(n, quiet)).join("");
      return `<div class="photo-rows__row"><div class="photo-rows__track" style="--row-speed:${speeds[r]}s">${set(r > 0)}${set(true)}</div></div>`;
    }).join("");
    root.insertAdjacentHTML("afterbegin", `<div class="photo-rows__rows">${rows}</div>
      <div class="container photo-rows__bar"><button class="pause-toggle" type="button" aria-pressed="false"><i data-lucide="pause"></i><i data-lucide="play"></i><span>Pause scrolling</span></button></div>`);
    root.classList.add("is-scrolling");
    const toggle = root.querySelector(".pause-toggle");
    toggle.addEventListener("click", () => {
      const paused = root.classList.toggle("is-paused");
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.querySelector("span").textContent = paused ? "Play scrolling" : "Pause scrolling";
    });

    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML = `<figure class="lightbox__figure"><img alt=""><figcaption><span class="lightbox__cap"></span> <span class="lightbox__count"></span></figcaption></figure>
      <button class="lightbox__btn lightbox__close" type="button" aria-label="Close"><i data-lucide="x"></i></button>
      <button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous photo"><i data-lucide="chevron-left"></i></button>
      <button class="lightbox__btn lightbox__next" type="button" aria-label="Next photo"><i data-lucide="chevron-right"></i></button>`;
    document.body.appendChild(box);
    const img = box.querySelector("img"), cap = box.querySelector(".lightbox__cap"), count = box.querySelector(".lightbox__count");
    let i = 0, opener = null;
    const show = (n) => {
      i = (n + photos.length) % photos.length;
      img.src = photos[i].href; img.alt = photos[i].alt;
      cap.textContent = photos[i].alt; count.textContent = `${i + 1} / ${photos.length}`;
    };
    root.addEventListener("click", (e) => {
      const link = e.target.closest(".photo-rows__item, .gallery__item");
      if (!link || typeof box.showModal !== "function") return; // old browsers: follow the link
      e.preventDefault();
      opener = link;
      show(link.dataset.index ? Number(link.dataset.index) : photos.findIndex((p) => p.href === link.getAttribute("href")));
      box.showModal();
    });
    box.addEventListener("close", () => opener?.focus({ preventScroll: true }));
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // click outside the photo
    box.querySelector(".lightbox__close").addEventListener("click", () => box.close());
    box.querySelector(".lightbox__prev").addEventListener("click", () => show(i - 1));
    box.querySelector(".lightbox__next").addEventListener("click", () => show(i + 1));
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    let sx = 0;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
  });
}

/* Flipbook: a two-page book that turns through the gallery's photos endlessly.
   Hovering the right page flips forward, the left page flips back (tap on touch screens).
   It only runs while on screen, has a Pause button, and doesn't auto-flip for reduced motion.
   Decorative (aria-hidden): every photo is also in the scrolling rows with its description. */
const FLIP = { turn: 900, auto: 3200, hover: 1500 }; // milliseconds: one page turn, auto pace, pace while hovering
function initFlipbook() {
  document.querySelectorAll("[data-flipbook]").forEach((root) => {
    const photos = [...document.querySelectorAll(".gallery img")].map((img) => img.getAttribute("src"));
    if (photos.length < 4) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const page = (cls) => `<div class="${cls}"><img alt="" decoding="async"></div>`;
    root.innerHTML = `<div class="flipbook__book" aria-hidden="true">
        ${page("flipbook__page flipbook__page--left")}${page("flipbook__page flipbook__page--right")}
        <div class="flipbook__leaf" hidden>${page("flipbook__face flipbook__face--front")}${page("flipbook__face flipbook__face--back")}</div>
      </div>
      <div class="flipbook__bar">
        <p class="flipbook__hint">Hover over a page to flip back or forward.</p>
        <button class="pause-toggle" type="button" aria-pressed="false"><i data-lucide="pause"></i><i data-lucide="play"></i><span>Pause</span></button>
      </div>`;
    const book = root.querySelector(".flipbook__book"), leaf = root.querySelector(".flipbook__leaf");
    const [left, right, front, back] = [...root.querySelectorAll("img")];
    const at = (k) => photos[((k % photos.length) + photos.length) % photos.length];
    let i = 0, busy = false, hoverDir = 0, paused = reduce, visible = false, timer;
    const show = () => { left.src = at(i); right.src = at(i + 1); new Image().src = at(i + 2); new Image().src = at(i + 3); };

    // One page turn: forward lifts the right page over the spine, back lifts the left page
    const flip = (dir) => {
      if (busy) return;
      const next = i + 2 * dir;
      if (reduce) { i = next; show(); return; }
      busy = true;
      leaf.className = `flipbook__leaf flipbook__leaf--${dir > 0 ? "forward" : "back"}`;
      front.src = dir > 0 ? at(i + 1) : at(i);
      back.src = dir > 0 ? at(next) : at(next + 1);
      (dir > 0 ? right : left).src = dir > 0 ? at(next + 1) : at(next); // page revealed underneath
      leaf.hidden = false;
      leaf.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${dir * -180}deg)` }],
        { duration: FLIP.turn, easing: "cubic-bezier(.45, .05, .35, 1)" }).finished.then(() => {
        i = next; show(); leaf.hidden = true; busy = false;
      });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!visible || (paused && !hoverDir)) return;
      timer = setTimeout(() => { flip(hoverDir || 1); schedule(); }, hoverDir ? FLIP.hover : FLIP.auto);
    };
    const side = (e) => { const r = book.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };

    book.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || side(e) === hoverDir) return;
      hoverDir = side(e); flip(hoverDir); schedule();
    });
    book.addEventListener("pointerleave", () => { hoverDir = 0; schedule(); });
    book.addEventListener("click", (e) => { if (e.pointerType !== "mouse") { flip(side(e)); schedule(); } });

    const toggle = root.querySelector(".pause-toggle");
    if (reduce) toggle.remove();
    toggle.addEventListener("click", () => {
      paused = !paused;
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.querySelector("span").textContent = paused ? "Play" : "Pause";
      schedule();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: .3 }).observe(book);
    } else { visible = true; schedule(); }
    show();
  });
}

/* Events slider: arrows + dots + swipe (touch screens), auto-advances every 8s, pauses on hover/focus */
function initSliders() {
  document.querySelectorAll("[data-slider]").forEach((root) => {
    const slides = [...root.querySelectorAll(".event-slider__slide")];
    const dotsWrap = root.querySelector(".event-slider__dots");
    if (!slides.length) return;
    const dots = slides.map((s, n) => {
      const d = document.createElement("button");
      d.type = "button"; d.className = "event-slider__dot";
      d.setAttribute("aria-label", `Event ${n + 1} of ${slides.length}: ${s.querySelector("h3").textContent}`);
      d.addEventListener("click", () => go(n));
      dotsWrap && dotsWrap.appendChild(d);
      return d;
    });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, timer, paused = false;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", String(k !== i)); s.inert = k !== i; });
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
      clearTimeout(timer);
      if (!reduce && !paused && slides.length > 1) timer = setTimeout(() => go(i + 1), 8000);
    };
    root.querySelector("[data-prev]")?.addEventListener("click", () => go(i - 1));
    root.querySelector("[data-next]")?.addEventListener("click", () => go(i + 1));
    // Swipe: a mostly-sideways swipe of 40px+ moves to the next (left) or previous (right) event
    const track = root.querySelector(".event-slider__track");
    let sx = 0, sy = 0;
    track?.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    track?.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    const pause = (on) => { paused = on; go(i); };
    root.addEventListener("mouseenter", () => pause(true));
    root.addEventListener("mouseleave", () => pause(false));
    root.addEventListener("focusin", () => pause(true));
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) pause(false); });
    if (slides.length < 2) root.querySelector(".event-slider__nav")?.remove();
    go(0);
  });
}

/* Writes a panel's outlined ministry word out letter by letter, holds it, erases it
   and writes it again — a slow continuous loop while that panel is showing */
const TYPE_SPEED = { type: 180, erase: 90, hold: 2600, pause: 700 }; // milliseconds
function typeWord(el) {
  if (!el) return;
  const word = el.dataset.word || (el.dataset.word = el.textContent.trim());
  clearTimeout(el._typing);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = word; return; }
  let n = 0, dir = 1;
  el.textContent = ""; el.classList.add("is-typing");
  const step = () => {
    if (el.closest("[hidden]")) { el.textContent = word; return; } // panel closed: stop the loop
    n += dir;
    el.textContent = word.slice(0, n);
    let wait = dir > 0 ? TYPE_SPEED.type : TYPE_SPEED.erase;
    if (n >= word.length) { dir = -1; wait = TYPE_SPEED.hold; }
    else if (n <= 0) { dir = 1; wait = TYPE_SPEED.pause; }
    el._typing = setTimeout(step, wait);
  };
  el._typing = setTimeout(step, TYPE_SPEED.pause);
}

/* Tabs ("Find your place") */
function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) { panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering"); typeWord(panel.querySelector(".place__word")); }
      });
    };
    // First panel's word writes itself out when the section scrolls into view
    const first = wrap.querySelector('[role="tabpanel"]:not([hidden]) .place__word');
    if (first && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { typeWord(first); io.disconnect(); } }, { threshold: .4 });
      io.observe(first.parentElement);
    }
    tabs.forEach((t, n) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const next = tabs[(n + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
          next.focus(); select(next);
        }
      });
    });
  });
}

/* Lite YouTube: thumbnail until clicked, then load the player */
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function ytMarkup(id, title) {
  return `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">
    <button class="yt__play" type="button" aria-label="Play: ${escAttr(title)}"><i data-lucide="play"></i></button>`;
}
// A .yt[data-uploads] box embeds the channel's uploads playlist (channel ID
// UC… → playlist UU…), so it always opens on the newest video without edits
function ytUploadsMarkup() {
  const list = SITE.youtubeChannelId.replace(/^UC/, "UU");
  return `<iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${list}&rel=0" title="Latest videos from ${SITE.name}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}
const ytIframe = (src, title) =>
  `<iframe src="${src}" title="${escAttr(title || "YouTube video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;

/* Plays a thumbnail's video in a page's main player instead of where the thumbnail is.
   Used by [data-plays-in="#player-id"] areas (Sermons page "Teaching series"): the player
   (.video-feature) swaps to the video, updates its title and date, and scrolls into view.
   Nothing leaves the page; only buttons that say "YouTube" go to YouTube. */
function playInPlayer(player, box) {
  const yt = player.querySelector(".yt");
  yt.dataset.id = box.dataset.id;
  yt.dataset.title = box.dataset.title || "";
  yt.innerHTML = ytIframe(`https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0`, box.dataset.title);
  const title = player.querySelector(".video-feature__body h3"), meta = player.querySelector(".video-feature__body p");
  if (title) title.textContent = box.dataset.title || "";
  if (meta) meta.textContent = box.dataset.meta || "";
  document.querySelectorAll(".card.is-playing").forEach((c) => c.classList.remove("is-playing"));
  box.closest(".card")?.classList.add("is-playing");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  player.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
}

/* Filter buttons for a card grid (Watch Live "Recent livestreams"):
   <div data-filters="#grid"> holds buttons with data-filter="all" or a playlist ID, and
   data-total = how many videos that filter has (not data-count, which is the count-up number effect). The page holds the first data-per cards of each
   filter (data-lists says which filters a card belongs to). Pressing a button shows those.
   <button data-more="#grid"> ("Show more") loads the full lists once (data-source, a JSON file
   from the content refresh) and shows data-per more each time, to the very last video; it hides
   itself when there is nothing more. Cards link to YouTube (new tab); nothing plays on the site. */
const videoDate = (ymd) => new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const videoCardHtml = (v) =>
  `<article class="card card--video" data-added><a class="card__link" href="https://www.youtube.com/watch?v=${escAttr(v.id)}" target="_blank" rel="noopener" aria-label="${escAttr(`${v.title}, ${videoDate(v.date)} (opens YouTube in a new tab)`)}"><div class="yt"><img src="https://i.ytimg.com/vi/${escAttr(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="yt__play" aria-hidden="true"><i data-lucide="play"></i></span></div><div class="card__body"><h3 style="font-size:18px">${escAttr(v.title)}</h3><p>${videoDate(v.date)} · YouTube <i data-lucide="arrow-up-right" class="card__ext"></i></p></div></a></article>`;

function initVideoFilters() {
  document.querySelectorAll("[data-filters]").forEach((bar) => {
    const grid = document.querySelector(bar.dataset.filters);
    if (!grid) return;
    const per = parseInt(grid.dataset.per, 10) || 8;
    const more = document.querySelector(`[data-more="${bar.dataset.filters}"]`);
    let filter = "all", limit = per, data = null, enterFrom = Infinity;
    const total = () => parseInt(bar.querySelector(`[aria-pressed="true"]`)?.dataset.total, 10) || 0;
    // The chosen filter's full list from the loaded file (null until loaded, or if it has none)
    const fullList = () => {
      if (!data) return null;
      // "All" includes the video in the Watch Live player too, like the playlist buttons (Nov 2026)
      const list = filter === "all" ? data.all : data.playlists?.find((p) => p.id === filter)?.videos;
      return list?.length ? list : null;
    };
    const render = () => {
      grid.querySelectorAll("[data-added]").forEach((c) => c.remove());
      const list = limit > per && fullList();
      let matches = 0;
      grid.querySelectorAll("[data-lists]").forEach((card) => {
        card.hidden = list || !(card.dataset.lists.split(" ").includes(filter) && matches++ < limit);
      });
      if (list) {
        grid.insertAdjacentHTML("beforeend", list.slice(0, limit).map(videoCardHtml).join(""));
        window.lucide && lucide.createIcons();
      }
      if (more) more.hidden = (list ? list.length : Math.max(total(), matches)) <= limit;
      // Cards released by "Show more" fade gently up into place, one after another (style.css .card--enter)
      [...grid.children].filter((c) => !c.hidden).slice(enterFrom).forEach((card, i) => {
        card.style.setProperty("--enter-d", `${Math.min(i, 7) * 60}ms`);
        card.classList.add("card--enter");
        card.addEventListener("animationend", () => card.classList.remove("card--enter"), { once: true });
      });
      enterFrom = Infinity;
    };
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      bar.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      filter = btn.dataset.filter;
      limit = per;
      render();
    });
    more?.addEventListener("click", async () => {
      const shownBefore = [...grid.children].filter((c) => !c.hidden).length;
      if (!data && more.dataset.source) {
        more.disabled = true;
        try { data = await (await fetch(more.dataset.source)).json(); } catch (err) { data = {}; }
        // Until the YouTube key has saved the full "All" list, use the recent-livestreams file (data-fallback)
        if (!data.all?.length && more.dataset.fallback) {
          try { data.all = await (await fetch(more.dataset.fallback)).json(); } catch (err) { /* keep what the page has */ }
        }
        more.disabled = false;
      }
      limit += per;
      enterFrom = shownBefore; // only the newly released cards animate
      render();
      // move keyboard focus to the first newly shown card, so keyboard users continue from there
      [...grid.children].filter((c) => !c.hidden)[shownBefore]?.querySelector("a")?.focus({ preventScroll: true });
    });
    render();
  });
}

/* "Show more" for a plain video grid with no filter buttons (Sermons page "Teaching series"):
   <button data-more="#grid" data-source="file.json" data-name="MSC Sermons" hidden>. The page holds the
   first data-per cards; each press adds data-per more from the JSON list (from the website update), to
   the very last video, and the button hides itself when there is nothing more. The new cards play in
   the page's main player like the others (data-plays-in on the grid); nothing goes to YouTube. */
function initMoreVideos() {
  document.querySelectorAll("[data-more][data-source]").forEach((more) => {
    const sel = more.dataset.more, grid = document.querySelector(sel);
    if (!grid || document.querySelector(`[data-filters="${sel}"]`)) return; // grids with filter buttons: initVideoFilters
    const per = parseInt(grid.dataset.per, 10) || 8, name = more.dataset.name || "";
    let list = null;
    // The message already in the page's main player (data-plays-in) is left out of the list
    const playerId = document.querySelector(`${grid.dataset.playsIn || "#none"} .yt[data-id]`)?.dataset.id;
    const shownIds = () => new Set([playerId, ...[...grid.querySelectorAll(".yt[data-id]")].map((b) => b.dataset.id)]);
    const load = async () => {
      if (!list) {
        try { list = (await (await fetch(more.dataset.source)).json()).filter((v) => v.id && v.date && !v.live); } catch (err) { list = []; }
      }
      return list;
    };
    const left = () => { const shown = shownIds(); return list.filter((v) => !shown.has(v.id)); };
    load().then(() => { more.hidden = !left().length; }); // small file; shows the button only if there is more
    more.addEventListener("click", async () => {
      more.disabled = true;
      await load();
      more.disabled = false;
      const next = left().slice(0, per);
      next.forEach((v, i) => {
        const card = document.createElement("article");
        card.className = "card card--enter";
        card.style.setProperty("--enter-d", `${Math.min(i, 7) * 60}ms`);
        const box = document.createElement("div");
        box.className = "yt";
        Object.assign(box.dataset, { id: v.id, title: v.title || "", meta: [name, videoDate(v.date)].filter(Boolean).join(" · ") });
        const body = document.createElement("div");
        body.className = "card__body";
        const h3 = document.createElement("h3");
        h3.style.fontSize = "18px";
        h3.textContent = v.title || "";
        const p = document.createElement("p");
        p.textContent = videoDate(v.date);
        body.append(h3, p);
        card.append(box, body);
        card.addEventListener("animationend", () => card.classList.remove("card--enter"), { once: true });
        grid.append(card);
        setupYt(box);
      });
      window.lucide && lucide.createIcons();
      more.hidden = !left().length;
      grid.querySelector(`.yt[data-id="${next[0]?.id}"] button`)?.focus({ preventScroll: true }); // keyboard users carry on from the new cards
    });
  });
}

// Thumbnail with a play button; the YouTube player only loads when clicked
function setupYt(box) {
  if (!box.innerHTML.trim()) box.innerHTML = ytMarkup(box.dataset.id, box.dataset.title || "video");
  box.addEventListener("click", () => {
    const area = box.closest("[data-plays-in]");
    const player = area && document.querySelector(area.dataset.playsIn);
    if (player) return playInPlayer(player, box);
    if (box.querySelector("iframe")) return;
    const src = box.dataset.src || `https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0`;
    box.innerHTML = ytIframe(src, box.dataset.title);
  });
}
/* "We're live now" bar, on every page while a service is streaming (any day: it follows the live
   check, not a timetable). Reads assets/data/youtube-live.json, which the website build fills when
   YouTube is live (status "live", with the stream's title), on load and every LIVE_BAR_SECONDS while
   the tab is visible; no YouTube quota. The bar sits under the header with a "Join live" link to Watch
   Live, and can be closed (remembered for that stream only). Watch Live itself has its own bar
   (initVideos), so it only gets the red dot added to the menu's Sermons / Watch Live links.
   To turn it off, set LIVE_BAR_SECONDS to 0. */
const LIVE_BAR_SECONDS = 60;
const LIVE_BAR_DELAY = 3; // seconds after the page opens before the bar slides in (catches the eye)
// Every live blink (bar's LIVE dot, menu dots, hero Watch Live icon) uses the livePulse animation;
// each starts when its element appears, so this lines them all up to pulse together.
const syncLivePulses = () => document.getAnimations?.().forEach((a) => { if (a.animationName === "livePulse") a.startTime = 0; });
function initLiveBar() {
  if (!LIVE_BAR_SECONDS) return;
  const header = document.getElementById("site-header");
  const onLivePage = !!document.querySelector(".yt[data-live]");
  const closedKey = "msc-live-bar-closed";
  const closedFor = () => { try { return localStorage.getItem(closedKey) || ""; } catch { return ""; } };
  let bar = null, dots = false;
  // Red dot (plus "live now" for screen readers) next to the menu's Sermons and Watch Live links
  const setDots = (on) => {
    if (on === dots) return;
    dots = on;
    document.documentElement.classList.toggle("is-live", on); // e.g. blinks the hero's Watch Live icon (style.css)
    document.querySelectorAll('#site-header .nav-link[href="sermons.html"], #site-header .dropdown a[href="live.html"], #mobile-menu a[href="live.html"]').forEach((a) => {
      if (on) a.insertAdjacentHTML("beforeend", '<span class="live-dot" aria-hidden="true"></span><span class="sr-only"> (live now)</span>');
      else a.querySelectorAll(".live-dot, .live-dot + .sr-only").forEach((s) => s.remove());
    });
    // The phone menu's Sermons button (it opens the submenu holding Watch Live)
    document.querySelectorAll(".m-group > button").forEach((b) => {
      if (b.textContent.trim() !== "Sermons") return;
      if (on) b.firstChild.after(Object.assign(document.createElement("span"), { className: "live-dot", ariaHidden: "true" }));
      else b.querySelector(".live-dot")?.remove();
    });
    if (on) syncLivePulses();
  };
  // "Sunday Service | November 29, 2026" → "Sunday Service"
  const shortName = (t) => {
    const s = String(t || "").split(/\s+[|–—-]\s+|,\s/)[0].trim();
    return s.length > 2 && s.length <= 40 ? s : "";
  };
  const show = (id, title) => {
    if (onLivePage || !header || closedFor() === id) return;
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "live-strip";
      bar.setAttribute("role", "status");
      // Slides in LIVE_BAR_DELAY seconds after the page opened (straight away if that time has passed)
      const el = bar, wait = Math.max(0, LIVE_BAR_DELAY * 1000 - performance.now());
      setTimeout(() => { if (bar === el) { header.append(el); syncLivePulses(); } }, wait);
    }
    const name = shortName(title);
    bar.innerHTML = `<span class="live-badge">Live</span>
      <span class="live-strip__text">${name ? `<strong>${escAttr(name)}</strong><span class="live-strip__now"> is live now</span>` : "We’re live now"}</span>
      <a class="btn btn--primary btn--sm" href="live.html">Join live</a>
      <button class="live-strip__close" type="button" aria-label="Close live notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
    bar.querySelector(".live-strip__close").addEventListener("click", () => {
      try { localStorage.setItem(closedKey, id); } catch {}
      hide();
    });
  };
  const hide = () => { bar?.remove(); bar = null; };
  let shownId = "";
  const check = () => fetch(`assets/data/youtube-live.json?t=${Date.now()}`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const live = d?.status === "live" && /^[\w-]{11}$/.test(d.liveVideoId || "");
      setDots(live);
      if (!live) { hide(); shownId = ""; return; }
      if (d.liveVideoId !== shownId || !bar) { shownId = d.liveVideoId; show(d.liveVideoId, d.title); }
    })
    .catch(() => {});
  check();
  setInterval(() => { if (!document.hidden) check(); }, LIVE_BAR_SECONDS * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
}

// The SITE.liveWindows entry we're in now, in church time (Eastern), whatever the visitor's time zone; else undefined
function inLiveWindow(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(now).map((x) => [x.type, x.value]));
  const hhmm = `${p.hour}:${p.minute}`;
  return (SITE.liveWindows || []).find((w) => w.day === p.weekday && hhmm >= w.from && hhmm < w.to);
}
function initVideos() {
  // A .yt[data-live] box (Watch Live) plays, right on the page, the stream the build picked
  // with the YouTube API: the live stream if there is one, else the most recent livestream
  // (SITE.liveVideoId). It also re-reads assets/data/youtube-live.json in case this page was
  // cached before a stream started. With neither, the channel's live stream is embedded.
  // Live switch: while the page is open (and its tab visible) it re-reads that file every
  // LIVE_CHECK_SECONDS, so nobody has to refresh when a service (Sunday, Tuesday or any other)
  // goes live. A player that hasn't been started switches to the stream by itself; one already
  // playing an older video gets a "We're live now" bar instead, so the viewer isn't cut off.
  // Reading the file uses no YouTube quota. To turn the switch off, set LIVE_CHECK_SECONDS to 0.
  const LIVE_CHECK_SECONDS = 30;
  document.querySelectorAll(".yt[data-live]").forEach((box) => {
    // In a service window (SITE.liveWindows) the player is a picture (SITE.livePoster) with the
    // service name and a play button; pressing play loads YouTube's "whatever the channel is
    // streaming now" player (setupYt uses data-src). No website update or live file check needed.
    const win = inLiveWindow();
    if (win) {
      box.dataset.src = `https://www.youtube-nocookie.com/embed/live_stream?channel=${SITE.youtubeChannelId}&autoplay=1&rel=0`;
      box.classList.add("yt--poster");
      const [name, time] = (win.label || "Service").split(" · "); // "Sunday Service · 10:00 AM" → name / time lines
      box.innerHTML = `<img src="${SITE.livePoster}" alt="">
        <div class="yt__overlay"><button class="yt__play" type="button" aria-label="Play: join ${escAttr(win.label || "the service")} live"><i data-lucide="play"></i></button>
          <span class="yt__caption"><strong>${escAttr(name)}</strong><span>${time ? `${escAttr(time)} · ` : ""}Press play to join live</span></span></div>`;
      return;
    }
    let shown = ""; // the video in this player
    const use = (id) => {
      shown = id; box.dataset.id = id; delete box.dataset.src;
      const img = box.querySelector("img");
      if (img) img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    };
    if (SITE.liveVideoId) use(SITE.liveVideoId);
    else box.dataset.src = `https://www.youtube-nocookie.com/embed/live_stream?channel=${SITE.youtubeChannelId}&autoplay=1`;
    let bar = null;
    const playLive = (id) => {
      bar?.remove(); bar = null;
      use(id);
      box.innerHTML = ytIframe(`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, box.dataset.title);
    };
    const showBar = (id) => {
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "live-alert";
        bar.setAttribute("role", "status");
        bar.innerHTML = `<span class="live-badge">Live</span><span class="live-alert__text">We’re live now</span>
          <button class="btn btn--primary btn--sm" type="button">Watch live</button>`;
        box.before(bar);
      }
      bar.querySelector("button").onclick = () => playLive(id);
    };
    const check = () => fetch(`assets/data/youtube-live.json?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const id = d?.liveVideoId || "", live = d?.status === "live";
        if (!/^[\w-]{11}$/.test(id)) return;
        const started = !!box.querySelector("iframe");
        if (id !== shown && (!started || live)) started ? showBar(id) : use(id);
        if (!live && bar) { bar.remove(); bar = null; } // the stream has ended
        // "Live" label on the thumbnail while the shown video is the live stream (text, not colour alone)
        const badge = box.querySelector(".live-badge");
        if (live && id === shown && !started && !badge) box.insertAdjacentHTML("beforeend", '<span class="live-badge yt__live">Live</span>');
        else if (!(live && id === shown)) badge?.remove();
      })
      .catch(() => {});
    check();
    if (LIVE_CHECK_SECONDS > 0) {
      setInterval(() => { if (!document.hidden) check(); }, LIVE_CHECK_SECONDS * 1000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    }
  });
  document.querySelectorAll(".yt[data-uploads]").forEach((box) => { box.innerHTML = ytUploadsMarkup(); });
  document.querySelectorAll(".yt[data-id], .yt[data-uploads]").forEach(setupYt);
  document.querySelectorAll("[data-youtube-grid]").forEach(loadFeedGrid);
  initVideoFilters();
  initMoreVideos();

  // Playlist: clicking a list item swaps the featured video
  document.querySelectorAll("[data-playlist]").forEach((pl) => {
    const feature = pl.querySelector(".video-feature .yt");
    const title = pl.querySelector(".video-feature h3");
    const meta = pl.querySelector(".video-feature p");
    const select = (item, scroll) => {
      pl.querySelectorAll(".video-list__item").forEach((x) => x.classList.remove("is-active"));
      item.classList.add("is-active");
      if (item.hasAttribute("data-uploads")) {
        feature.dataset.uploads = "";
        feature.innerHTML = ytUploadsMarkup();
      } else {
        delete feature.dataset.uploads;
        feature.dataset.id = item.dataset.id;
        feature.dataset.title = item.dataset.title;
        feature.innerHTML = ytMarkup(item.dataset.id, item.dataset.title);
      }
      title.textContent = item.dataset.title;
      meta.textContent = item.dataset.meta || "";
      window.lucide && lucide.createIcons();
      if (scroll && window.innerWidth < 960) feature.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    pl.addEventListener("click", (e) => {
      const item = e.target.closest(".video-list__item");
      if (item) select(item, true);
    });
    if (pl.hasAttribute("data-youtube-feed")) loadChannelFeed(pl, select);
  });
}

/* Channel feed: [data-youtube-feed="N"] replaces the playlist's list with the
   channel's N newest uploads, newest first, and features the newest one.
   Add data-youtube-source="streams" to use only the channel's live streams
   (its YouTube "Live" tab). If the feed can't be reached, the hand-written
   list stays as a fallback. */
// Reads the channel's videos (newest first) from assets/data/youtube-*.json, which the
// website update (scripts/cms-build.mjs) refreshes from YouTube's public feed, so it works
// on any static host. source "streams" = only its live streams (the YouTube "Live" tab).
// Returns [] if unreachable, leaving the list already in the page.
async function fetchChannelVideos(source) {
  try {
    const res = await fetch(`assets/data/youtube-${source === "streams" ? "streams" : "uploads"}.json`);
    if (!res.ok) return [];
    return (await res.json()).map((v) => ({ id: v.id, title: v.title || "", date: new Date(v.published) }))
      .filter((v) => v.id && !isNaN(v.date)).sort((a, b) => b.date - a.date);
  } catch (e) { return []; }
}
// Dates shown in the church's time zone, so a Sunday stream reads as Sunday
const feedDate = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

/* Video card grid: [data-youtube-grid="N"] replaces its cards with the channel's
   N newest videos; add data-youtube-source="streams" for live streams only.
   The video playing in the Watch Live player (SITE.liveVideoId) is skipped so it
   isn't shown twice. If the feed can't be reached, the hand-written cards stay. */
async function loadFeedGrid(grid) {
  const count = parseInt(grid.dataset.youtubeGrid, 10) || 4;
  const videos = (await fetchChannelVideos(grid.dataset.youtubeSource))
    .filter((v) => v.id !== SITE.liveVideoId).slice(0, count);
  if (!videos.length) return;
  grid.replaceChildren(...videos.map((v) => {
    const card = document.createElement("article");
    card.className = "card";
    const box = document.createElement("div");
    box.className = "yt";
    box.dataset.id = v.id;
    box.dataset.title = v.title;
    const body = document.createElement("div");
    body.className = "card__body";
    const h3 = document.createElement("h3");
    h3.style.fontSize = "18px";
    h3.textContent = v.title;
    const p = document.createElement("p");
    p.textContent = feedDate(v.date);
    body.append(h3, p);
    card.append(box, body);
    setupYt(box);
    return card;
  }));
  window.lucide && lucide.createIcons();
}

async function loadChannelFeed(pl, select) {
  const list = pl.querySelector(".video-list");
  const count = parseInt(pl.dataset.youtubeFeed, 10) || 8;
  const videos = (await fetchChannelVideos(pl.dataset.youtubeSource)).slice(0, count);
  if (!videos.length) return; // keep the fallback list
  list.replaceChildren(...videos.map((v) => {
    const day = feedDate(v.date);
    const item = document.createElement("button");
    item.className = "video-list__item";
    item.dataset.id = v.id;
    item.dataset.title = v.title;
    item.dataset.meta = `${SITE.name} · ${day}`;
    const img = document.createElement("img");
    img.src = `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`;
    img.alt = "";
    img.loading = "lazy";
    const text = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = v.title;
    const small = document.createElement("span");
    small.textContent = day;
    text.append(strong, small);
    item.append(img, text);
    return item;
  }));
  select(list.firstElementChild, false);
}

/* Scroll reveal */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
}

/* Leadership page: wrap each minister's photo so it can carry the soft shade that
   lifts and brightens on hover (style.css .minister__photo). */
function initMinisters() {
  document.querySelectorAll(".minister").forEach((card) => {
    const img = card.querySelector("img"), role = card.querySelector(".minister__role");
    // Photo-only cards (About page pastors) get no shade or hover
    if (!img || !role || img.parentElement.classList.contains("minister__photo")) return;
    const photo = document.createElement("div");
    photo.className = "minister__photo";
    img.replaceWith(photo);
    photo.append(img);
  });
}

/* Count-up numbers: <b data-count="10000" data-format="grouped" data-suffix="+">10,000+</b>
   counts from 0 the first time it scrolls into view. The final value stays in the HTML,
   so it shows as-is without JavaScript or with reduced motion.
   data-format: "plain" (1952, default), "grouped" (10,000) or "compact" (1M). */
function initCounters() {
  const els = document.querySelectorAll("[data-count]");
  if (!els.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const DURATION = 1800; // ms
  const fmt = (el) => {
    const f = el.dataset.format;
    const nf = new Intl.NumberFormat("en-US", f === "compact" ? { notation: "compact", maximumFractionDigits: 1 } : { useGrouping: f === "grouped" });
    return (n) => (el.dataset.prefix || "") + nf.format(n) + (el.dataset.suffix || "");
  };
  const run = (el) => {
    const end = Number(el.dataset.count), show = fmt(el), t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / DURATION, 1), eased = 1 - Math.pow(1 - p, 3); // ease-out
      el.textContent = show(p < 1 ? Math.round(end * eased) : end);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
  }), { threshold: 0.6 });
  els.forEach((el) => { el.textContent = fmt(el)(0); io.observe(el); });
}

/* Links to a section (e.g. events.html#regular) land on its start even when content
   above it loads late (shared snippets, images). A collapsed FAQ item
   (e.g. plan-a-visit.html#ride) is also opened. */
function openTargetDetails() {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (!el) return;
  if (el.tagName === "DETAILS") el.open = true;
  // Scroll to it once the page has loaded, then keep it in place for a few seconds while
  // late content above it (lazy images) changes the page height, unless the visitor scrolls first
  const align = () => el.scrollIntoView({ behavior: "instant" });
  const settle = () => {
    align();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(align);
    const stop = () => { ro.disconnect(); ["wheel", "touchstart", "keydown"].forEach((t) => removeEventListener(t, stop)); };
    ["wheel", "touchstart", "keydown"].forEach((t) => addEventListener(t, stop, { passive: true }));
    ro.observe(document.body);
    setTimeout(stop, 4000);
  };
  if (document.readyState === "complete") setTimeout(settle, 100); else addEventListener("load", () => setTimeout(settle, 100));
}

/* In-page sub-navigation highlight */
function initSubnav() {
  const nav = document.querySelector(".subnav");
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  targets.forEach((t) => io.observe(t));
}

/* Section tabs (About, Ministries, Departments). Links are plain #anchors, so smooth scrolling, deep links
   and Back/Forward stay native; this only (1) measures the floating header so the bar
   sticks 10px under it and anchors land below both, (2) hides the stuck bar while
   scrolling down and shows it on scroll up, (3) marks the tab whose section has
   reached the bar. One rAF-throttled scroll handler does all three. */
function initTabnav() {
  const nav = document.querySelector("[data-tabnav]");
  const shell = document.querySelector(".nav-shell");
  if (!nav || !shell) return;
  const GAP = 10;
  const root = document.documentElement;
  const before = nav.previousElementSibling; // the hero: its bottom is where the bar sits in flow
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  const canStick = () => getComputedStyle(nav).position === "sticky";
  let lastY = scrollY, frame = 0, locked = false, unlock;

  const setActive = (link) => links.forEach((a) => (a === link ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  const update = () => {
    frame = 0;
    const top = shell.getBoundingClientRect().bottom + GAP;
    const sticky = canStick();
    const reserve = sticky ? top + nav.offsetHeight : top;
    root.style.setProperty("--tabnav-top", top + "px");
    root.style.setProperty("--tabnav-offset", reserve + 16 + "px");

    const y = scrollY, stuck = sticky && before.getBoundingClientRect().bottom <= top;
    if (!stuck || locked || y < lastY - 4) nav.classList.remove("is-hidden");
    else if (y > lastY + 4 && !nav.contains(document.activeElement)) nav.classList.add("is-hidden");
    if (Math.abs(y - lastY) > 4 || !stuck) lastY = y;

    if (locked) return;
    let current = 0;
    // A section counts once its top is within 64px of the bar: anchors land 16px below it,
    // with slack for the header shrinking after the jump
    targets.forEach((t, n) => { if (t && t.getBoundingClientRect().top <= reserve + 64) current = n; });
    setActive(links[current]);
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

  // A click jumps the indicator straight to its tab and keeps the bar in view while
  // the page scrolls there, instead of flickering through the tabs in between.
  const lock = (a) => {
    setActive(a); locked = true; nav.classList.remove("is-hidden");
    clearTimeout(unlock); unlock = setTimeout(release, 1200);
  };
  links.forEach((a) => a.addEventListener("click", () => lock(a)));
  const release = () => { clearTimeout(unlock); if (locked) { locked = false; lastY = scrollY; schedule(); } };
  addEventListener("scrollend", release);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("hashchange", schedule);
  document.getElementById("site-header")?.addEventListener("transitionend", schedule);
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  // Back/Forward onto a section entry: scroll to it (browsers don't always restore these)
  addEventListener("popstate", () => {
    const link = links.find((a) => a.hash === location.hash);
    if (link) { lock(link); document.getElementById(link.hash.slice(1)).scrollIntoView({ behavior: "instant" }); }
  });
  update();
  // Deep link (about.html#pastor): re-align once the header and fonts have settled
  const deep = links.find((a) => a.hash === location.hash);
  if (deep) addEventListener("load", () => { update(); lock(deep); document.getElementById(deep.hash.slice(1)).scrollIntoView({ behavior: "instant" }); });
  else previewTabnav(nav);
}

/* Phones only: once the page has loaded, the section tabs scroll slowly sideways in a loop (the tabs
   wrap round like a ticker) for one full lap, so visitors see every tab; it stops when the first tab is
   back in its starting place. While a mouse is over the bar, a finger is on it, or keyboard focus is in
   it, it pauses; a moment after that ends it carries on from where the bar is (also after a swipe)
   until the first tab is back. Skipped when the visitor prefers reduced motion or all tabs already fit.
   Hover is worked out from where the pointer is on screen (checked every frame), not only from
   "entered/left" events, because some browsers and phone simulators don't send those reliably.
   How it loops: a copy of the tabs is added after the real ones (hidden from screen readers and the
   keyboard; tapping a copy still goes to its section) and removed again when the lap ends. */
function previewTabnav(nav) {
  if (!matchMedia("(max-width: 767px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SPEED = 40, DELAY = 800, RESUME = 900; // px per second (lower = slower); wait after load; wait after a pause, in ms
  const list = nav.querySelector(".tabnav__list");
  const canHover = matchMedia("(any-hover: hover)");
  let done = false, copies = [], lap = 0, pos = 0, last = 0, dir = 1, heldAt = 0, wasHeld = false;
  let pointer = null, touching = false; // last mouse position on screen; finger currently down on the bar

  const over = () => {
    if (!pointer) return false;
    const r = nav.getBoundingClientRect();
    return pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
  };
  const holding = () => touching || over() || (canHover.matches && nav.matches(":hover")) || !!nav.querySelector(":focus-visible");

  // Where the mouse is (any element, so it works even if a browser reports the wrong target)
  const track = (e) => { if (e.pointerType !== "touch") pointer = { x: e.clientX, y: e.clientY }; };
  document.addEventListener("pointermove", track, { passive: true });
  document.addEventListener("pointerdown", track, { passive: true });
  nav.addEventListener("pointerenter", track, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { pointer = null; }); // mouse left the window
  // Fingers: down on the bar holds it; lifted anywhere lets go
  nav.addEventListener("touchstart", () => { touching = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach((t) => document.addEventListener(t, (e) => { if (!e.touches.length) touching = false; }, { passive: true }));
  // Mouse wheel on the bar: treat as a short hold
  nav.addEventListener("wheel", () => { heldAt = performance.now(); wasHeld = true; }, { passive: true });

  const step = (now) => {
    if (done) return;
    if (holding()) { heldAt = now; wasHeld = true; last = 0; requestAnimationFrame(step); return; }
    if (wasHeld) {
      if (now - heldAt < RESUME) { requestAnimationFrame(step); return; }
      wasHeld = false;
      pos = nav.scrollLeft; // carry on from wherever the bar is now (the visitor may have swiped)
      dir = pos > lap ? -1 : 1; // swiped past the end point: drift gently back to it instead of starting another lap
    }
    pos += dir * (last ? (now - last) / 1000 : 0) * SPEED;
    if (dir * (pos - lap) > 0) pos = lap;
    last = now;
    nav.scrollLeft = pos;
    if (pos !== lap) { requestAnimationFrame(step); return; }
    // The first tab is back where it started: swap the copies out unseen and stop for good
    done = true; nav.scrollLeft = 0; copies.forEach((li) => li.remove()); copies = [];
  };

  const run = () => {
    if (!list || nav.scrollWidth - nav.clientWidth < 8) { done = true; return; }
    const items = [...list.children];
    copies = items.map((li) => {
      const copy = li.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.querySelectorAll("a").forEach((a) => { a.tabIndex = -1; a.removeAttribute("aria-current"); });
      list.append(copy);
      return copy;
    });
    lap = copies[0].offsetLeft - items[0].offsetLeft; // one lap = the copy of the first tab reaches the first tab's place
    pos = nav.scrollLeft; dir = pos > lap ? -1 : 1;
    requestAnimationFrame(step);
  };
  const begin = () => setTimeout(run, DELAY);
  if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
}

/* Map "zoom in" (Contact and Plan a Visit): <div class="map-zoom" data-map-zoom="8"><iframe class="map" …></iframe></div>
   (heads for SITE.mapCenter; a data-map-center="lat,lng" on the wrapper overrides it for that map)
   The map first appears as a wide view (Google zoom level = data-map-zoom: 8 = the state, 12 = the town),
   then, once it is in view, zooms in one continuous move to its normal street view (level 17).
   How: the real map is kept invisible (.is-waiting) while copies of the map load on top, ahead of time as
   the visitor scrolls towards it, so the street view never shows first. One copy per LAYER_STEP levels
   (8 and 12 here), widest on top. All of them follow one shared zoom timeline: each copy grows towards
   the church while it is the one on show, then fades into the next, and the last fades into the real
   map, which is untouched and ready to use straight after. The copies are centred on the church's
   coordinates, which gives them no red pin (a pin would be blown up into a big red blob).
   Skipped with reduced motion; if the copies are slow to load they are removed and the normal map shows. */
function initMapZoom() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const MS_PER_LEVEL = 720, START_DELAY = 500, LAYER_STEP = 4; // zoom speed; pause on the wide view; levels per copy
  document.querySelectorAll("[data-map-zoom]").forEach((box) => {
    const map = box.querySelector("iframe");
    if (!map) return;
    const from = parseInt(box.dataset.mapZoom, 10) || 12, to = 17; // to = the level Google's embed opens an address at (checked Nov 2026)
    const center = (box.dataset.mapCenter || SITE.mapCenter || "").replace(/\s/g, "");
    const srcAt = (z) => /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(center)
      ? `https://www.google.com/maps?ll=${center}&z=${z}&output=embed`
      : map.src.replace(/([?&])z=\d+/, "$1") + `&z=${z}`;
    const loaded = (f) => new Promise((ok) => f.addEventListener("load", ok, { once: true }));
    const mapLoaded = loaded(map);
    box.classList.add("is-waiting"); // real map hidden until the wide view covers it

    const levels = []; // copies at from, from + LAYER_STEP, … (none closer than 3 levels to the street view)
    for (let z = from; z === from || z <= to - 3; z += LAYER_STEP) levels.push(z);
    let layers = [], ready = null;
    const removeAll = () => { layers.forEach((f) => f.remove()); layers = []; };
    const prepare = () => {
      if (ready) return; // only once, whichever observer below fires first
      layers = levels.map((z, n) => {
        const f = document.createElement("iframe");
        f.className = "map-zoom__wide";
        f.src = srcAt(z);
        f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.title = "";
        f.style.zIndex = levels.length - n; // widest on top
        // Copies after the first are twice the box's size (centred), so at half scale they can already show
        // the view one level wider than their own, and take over before the copy above swells too much
        if (n > 0) Object.assign(f.style, { width: "200%", height: "200%", left: "-50%", top: "-50%" });
        box.append(f);
        return f;
      });
      const giveUp = setTimeout(() => { removeAll(); box.classList.remove("is-waiting"); }, 12000);
      ready = Promise.all([...layers.map(loaded), mapLoaded]).then(() => { clearTimeout(giveUp); box.classList.remove("is-waiting"); });
    };
    // Load the copies ahead of time, while the map is still a screen or so away
    const early = new IntersectionObserver(([en]) => { if (en.isIntersecting) { early.disconnect(); prepare(); } }, { rootMargin: "100% 0px" });
    early.observe(box);

    // One shared timeline: the view's zoom level L goes from `from` to `to`, each level taking the same time.
    // A copy at level z is scaled 2^(L - z) (never below its starting size: 1, or 0.5 for the double-size
    // copies). It fades out while it still shows clear roads and labels: over 1.5 levels from 2.75 levels
    // before the next copy's level, or, for the last copy, over 2 levels from 2.75 before the street view.
    const SAMPLES = 60;
    const framesFor = (z, next, minScale) => {
      const frames = [], fadeFrom = next - 2.75, fadeLen = next === to ? 2 : 1.5;
      for (let i = 0; i <= SAMPLES; i++) {
        const p = i / SAMPLES, L = from + (to - from) * p;
        const fade = Math.min(1, Math.max(0, (L - fadeFrom) / fadeLen));
        frames.push({ offset: p, transform: `scale(${Math.max(minScale, 2 ** (L - z))})`, opacity: 1 - fade });
      }
      return frames;
    };
    // Zoom once most of the map is on screen and everything has loaded
    const go = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      go.disconnect();
      prepare();
      ready.then(() => setTimeout(() => {
        if (!layers.length || !layers[0].isConnected) return;
        const duration = (to - from) * MS_PER_LEVEL;
        layers.forEach((f, n) => {
          f.classList.add("is-going");
          f.animate(framesFor(levels[n], levels[n + 1] ?? to, n > 0 ? 0.5 : 1), { duration, easing: "cubic-bezier(.45, 0, .4, 1)", fill: "forwards" })
            .finished.finally(() => f.remove());
        });
      }, START_DELAY));
    }, { threshold: 0.5 });
    go.observe(box);
  });
}

/* US states for any form: <select data-us-states> gets one option per state
   (value = postal code, text = full name) after its own placeholder option */
const US_STATES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado",
  CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky",
  LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire",
  NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming"
};
function fillStateSelects() {
  document.querySelectorAll("select[data-us-states]").forEach((sel) => {
    sel.append(...Object.entries(US_STATES).map(([code, name]) => new Option(name, code)));
  });
}

/* City suggestions: <input data-city-for="state"> suggests the cities and towns of the
   state chosen in the select named "state", while still accepting any typed name.
   Lists are in assets/data/cities/XX.json (US Census Bureau 2024 Gazetteer places),
   loaded only for the state picked. Without them it stays a plain text box. */
function initCityLists() {
  const cache = {};
  document.querySelectorAll("input[data-city-for]").forEach((input) => {
    const state = input.form?.elements[input.dataset.cityFor];
    if (!state) return;
    const list = document.createElement("datalist");
    list.id = `${input.id}-options`;
    input.after(list);
    input.setAttribute("list", list.id);
    state.addEventListener("change", async () => {
      const code = state.value;
      list.replaceChildren();
      if (!code) return;
      try {
        cache[code] ||= fetch(`assets/data/cities/${code}.json`).then((r) => (r.ok ? r.json() : []));
        const cities = await cache[code];
        if (state.value !== code) return; // state changed again while loading
        list.append(...cities.map((c) => new Option(c)));
      } catch (e) { delete cache[code]; /* keep the plain text box */ }
    });
  });
}

/* Prototype forms: validate & show a confirmation (no data is sent anywhere) */
function initForms() {
  document.querySelectorAll("form[data-demo]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const ok = form.querySelector(".form-success");
      if (ok) { ok.classList.add("is-visible"); ok.focus(); }
      form.reset();
    });
  });
}

document.documentElement.classList.remove("no-js");
fillStateSelects();
initCityLists();
initHeader();
initSearch();
initHero();
initFloatGallery();
initSliders();
initGallery();
initFlipbook();
openTargetDetails();
initTabs();
initVideos();
initLiveBar();
initReveal();
initCounters();
initMinisters();
initSubnav();
initTabnav();
initMapZoom();
initForms();
if (window.lucide) lucide.createIcons();
