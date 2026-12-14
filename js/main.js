// 美容家 内藤友美 オフィシャルサイト：共通の動き
(() => {
  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const header = $(".hd");
  const hero = $(".hero");
  const GAP = 20; // 見出しをヘッダーのすぐ下（20px）で止める

  // 最初の画面
  // 写真を読み込んでから開く（読み込み前に始まって、何もない枠だけが見えるのを防ぐ）
  const heroImg = $(".hero__photo img");
  let started = false;
  const start = () => { if (started) return; started = true; requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-in"))); };
  if (heroImg.complete) start(); else { heroImg.addEventListener("load", start); heroImg.addEventListener("error", start); setTimeout(start, 2500); }

  // ヘッダー：最初の画面を過ぎたら背景をつける
  const onScroll = () => header.classList.toggle("is-solid", scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // ヘッダーの案（?nav=a：大きなメニュー画面／?nav=b：右端の縦書き目次）と、
  // メニューボタンの案（?btn=4／5／6）。決まったら片方・1つだけ残す
  const NAV = { a: "A：大きなメニュー画面", b: "B：右端の縦書き目次" };
  const BTN = { 4: "4：アーチ", 5: "5：回る文字の輪", 6: "6：Menu＋波線" };
  const FV = { 0: "今の案（左右）", 1: "1：全面写真", 2: "2：アーチ＋縦書き", 3: "3：写真の下に大きな文字" };
  const root = document.documentElement;
  const q = new URLSearchParams(location.search);
  const navPick = q.get("nav");
  root.dataset.btn = BTN[q.get("btn")] ? q.get("btn") : "4";
  root.dataset.fv = FV[q.get("fv")] ? q.get("fv") : "2";
  root.dataset.nav = NAV[navPick] ? navPick : "b";
  const isA = () => root.dataset.nav === "a";
  if (NAV[navPick]) {
    root.dataset.nav = navPick;
    // 見比べ用の切り替えバー（案が決まったら、この if の中ごと消す）
    const bar = document.createElement("div");
    bar.className = "nav-switch";
    const row = (title, key, items) => {
      const r = document.createElement("div");
      r.className = "nav-switch__row"; r.dataset.key = key;
      const label = document.createElement("span");
      label.textContent = title;
      r.append(label);
      Object.keys(items).forEach(k => {
        const b = document.createElement("button");
        b.type = "button"; b.dataset.k = k; b.textContent = items[k];
        b.classList.toggle("is-on", root.dataset[key] === k);
        r.append(b);
      });
      return r;
    };
    bar.append(row("最初の画面", "fv", FV), row("ヘッダー", "nav", NAV), row("ボタン", "btn", BTN));
    const sync = () => {
      bar.querySelector('[data-key="btn"]').hidden = !isA();
      history.replaceState(null, "", "?fv=" + root.dataset.fv + "&nav=" + root.dataset.nav + (isA() ? "&btn=" + root.dataset.btn : ""));
    };
    bar.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const r = b.parentElement;
      if (r.dataset.key === "nav") setMenu(false);
      root.dataset[r.dataset.key] = b.dataset.k;
      $$("button", r).forEach(x => x.classList.toggle("is-on", x === b));
      sync();
      if (r.dataset.key === "fv") {
        // 最初の画面の案を変えたら、出てくる動きを最初からもう一度見せる
        scrollTo({ top: 0 });
        hero.classList.add("no-anim"); hero.classList.remove("is-in");
        void hero.offsetWidth;
        hero.classList.remove("no-anim");
        requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-in")));
      }
    });
    document.body.append(bar);
    sync();
  }

  // メニュー（案A では大きなメニュー画面、それ以外はスマホ用メニュー）
  const menuBtn = $(".hd__menu");
  const bigMenu = $(".big-menu");
  const setMenu = open => {
    const cls = isA() ? "bigmenu-open" : "menu-open";
    if (open) {
      // メニューは、ボタンの真ん中から円が広がるように開く（スマホ用メニューも同じ）
      const r = menuBtn.getBoundingClientRect();
      [bigMenu, $(".sp-menu")].forEach(m => {
        m.style.setProperty("--mx", r.left + r.width / 2 + "px");
        m.style.setProperty("--my", r.top + r.height / 2 + "px");
      });
    }
    document.body.classList.remove("menu-open", "bigmenu-open");
    if (open) document.body.classList.add(cls);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    $(".sp-menu").setAttribute("aria-hidden", !(open && !isA()));
    bigMenu.setAttribute("aria-hidden", !(open && isA()));
  };
  menuBtn.addEventListener("click", () => setMenu(!/menu-open/.test(document.body.className)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  // 案A：メニューの項目に乗せると、右の写真がその区画の写真に切り替わる
  const bmImg = $(".big-menu__photo img");
  let bmTimer;
  $$(".big-menu__list a").forEach(a => a.addEventListener("mouseenter", () => {
    $$(".big-menu__list a").forEach(x => x.classList.toggle("is-hover", x === a));
    if (bmImg.src === a.dataset.img) return;
    clearTimeout(bmTimer);
    bmImg.classList.add("is-fade");
    bmTimer = setTimeout(() => { bmImg.src = a.dataset.img; bmImg.classList.remove("is-fade"); }, 250);
  }));
  // 写真を先に読み込んでおく（乗せたとき、すぐ出るように）
  $$(".big-menu__list a").forEach(a => { const im = new Image(); im.src = a.dataset.img; });

  // 案B：いま読んでいる区画の目次に印をつける
  const idxLinks = $$(".side-index a");
  const idxIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    idxLinks.forEach(l => l.classList.toggle("is-current", l.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  idxLinks.forEach(l => { const s = $(l.getAttribute("href")); if (s) idxIO.observe(s); });
  // 最初の区画より上（最初の画面・お悩み）では、どこにも印をつけない
  const firstSec = $(idxLinks[0].getAttribute("href"));
  addEventListener("scroll", () => {
    if (scrollY + innerHeight * .5 < firstSec.offsetTop) idxLinks.forEach(l => l.classList.remove("is-current"));
  }, { passive: true });

  // ページ内リンク：見出しがヘッダーのすぐ下に来る位置で止める
  const pageTop = el => el.getBoundingClientRect().top + scrollY;
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const sec = id === "top" ? null : document.getElementById(id);
    e.preventDefault();
    setMenu(false);
    if (!sec) { scrollTo({ top: 0, behavior: "smooth" }); return; }
    const full = sec.classList.contains("concept"); // 全面写真の区画は、区画の頭に合わせる
    const anchor = full ? sec : (sec.querySelector("[data-anchor]") || sec);
    const top = pageTop(anchor) - (full ? 0 : header.offsetHeight + GAP);
    scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    history.replaceState(null, "", "#" + id);
  });

  // 大きな写真・流れ：画面に入ったら1回だけ動かす
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("is-in");
    io.unobserve(en.target);
  }), { rootMargin: "0px 0px -15% 0px" });
  $$(".reveal-photo, [data-sequence]").forEach(el => io.observe(el));

  // 数字のカウントアップ
  const countIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("ja-JP");
      if (p < 1) requestAnimationFrame(step);
    };
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(step);
    countIO.unobserve(el);
  }), { threshold: .6 });
  $$("[data-count]").forEach(el => countIO.observe(el));

  // フォーム：かんたんな入力チェックと、送信後の案内（送信先は未接続）
  const form = $(".form");
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("input[required]", form).forEach(inp => {
      const bad = !inp.value.trim() || (inp.type === "email" && !/^\S+@\S+\.\S+$/.test(inp.value));
      inp.classList.toggle("is-error", bad);
      if (bad && ok) { inp.focus(); ok = false; }
    });
    if (!ok) return;
    // TODO：送信先（メール／予約ツール）が決まったらここでつなぐ
    $(".form__done", form).hidden = false;
    $("button[type=submit]", form).disabled = true;
  });
})();
