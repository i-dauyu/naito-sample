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
  // スマホの最初の画面の余白の埋め方を見比べる（?sp=a／b／c）。決まったら1つだけ残す
  if (["a", "b", "c"].includes(q.get("sp"))) root.dataset.sp = q.get("sp");
  // PCの最初の画面の余白の飾りを見比べる（?deco=1 線のアーチ／2 光の玉／3 きらめき／4 円と点の線画／5 線のアーチ＋きらめき）
  root.dataset.deco = ["1", "2", "3", "4", "5"].includes(q.get("deco")) ? q.get("deco") : "2"; // 決定：2 光の玉
  // 下の区画の下地（?bg=1 光の玉／2 白と淡い紫を交互／3 ページ全体のグラデーション／4 紙のような質感）。決まったら1つだけ残す
  root.dataset.bg = ["10", "11", "12"].includes(q.get("bg")) ? q.get("bg") : "12"; // いったん 12（色が混ざる）に決定。10・11 も ?bg= で見られるように残す
  // 5：ページ全体の後ろに、ゆっくり流れる霧（Vanta.js の FOG・MITライセンス。three.js が必要なので、この案のときだけ読み込む）
  const FOG_COLORS = {
    10: { midtoneColor: 0xdfd2ec, lowlightColor: 0xf2d9e5, baseColor: 0xf4f1f7 }
  };

  const startFog = () => {
    if (document.getElementById("bg-fx") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fx = document.createElement("div");
    fx.id = "bg-fx"; fx.setAttribute("aria-hidden", "true");
    document.body.prepend(fx);
    const load = src => new Promise((ok, ng) => { const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = ng; document.head.append(t); });
    load("https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js")
      .then(() => load("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.fog.min.js"))
      .then(() => {
        window.VANTA.FOG({
          el: fx, mouseControls: false, touchControls: false, gyroControls: false,
          // 色の差を少し広げて、流れがわかるように。速さは 1.6（0.6 だと止まって見えた）
          // 霧の色（はじめの霧と、彩度を落とした霧の中間）
          highlightColor: 0xffffff, ...FOG_COLORS[root.dataset.bg],
          blurFactor: 0.55, speed: 1.6, zoom: 0.9
        });
      })
      .catch(() => fx.remove());
  };
  // ページ全体の後ろに置く背景の入れ物（6〜8で使う）
  const makeFx = () => {
    if (document.getElementById("bg-fx")) return null;
    const fx = document.createElement("div");
    fx.id = "bg-fx"; fx.setAttribute("aria-hidden", "true");
    document.body.prepend(fx);
    return fx;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 11：光沢のある大きな波の面（Vanta.js の WAVES・MIT）。淡い紫の、ゆったりうねる3Dの面
  const startWaves = () => {
    const fx = makeFx(); if (!fx || still) return;
    const load = src => new Promise((ok, ng) => { const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = ng; document.head.append(t); });
    load("https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js")
      .then(() => load("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.waves.min.js"))
      .then(() => window.VANTA.WAVES({ el: fx, mouseControls: false, touchControls: false, gyroControls: false, color: 0xcbbbdf, shininess: 35, waveHeight: 14, waveSpeed: 0.45, zoom: 0.85 }))
      .catch(() => fx.remove());
  };

  // 12：大きな色のかたまりがゆっくり混ざり合うメッシュグラデーション（自作のWebGL）。紫・ピンク・白がはっきり動く
  const startMesh = () => {
    const fx = makeFx(); if (!fx) return;
    const c = document.createElement("canvas"); fx.append(c);
    const gl = c.getContext("webgl"); if (!gl) return;
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;uniform vec2 r;uniform float t;
      vec3 blob(vec2 uv,vec2 c,vec3 col,float s){float d=length(uv-c);return col*exp(-d*d/s);}
      void main(){vec2 uv=gl_FragCoord.xy/r;uv.x*=r.x/r.y;float a=r.x/r.y;float tt=t*.12;
        vec3 base=vec3(.982,.972,.962);
        vec2 p1=vec2(a*(.25+.18*sin(tt*.9)),.7+.15*cos(tt*.7));
        vec2 p2=vec2(a*(.75+.15*cos(tt*.6)),.3+.18*sin(tt*.8));
        vec2 p3=vec2(a*(.55+.22*sin(tt*.5+1.)),.85+.1*sin(tt*1.1));
        vec2 p4=vec2(a*(.15+.12*cos(tt*.75+2.)),.15+.12*cos(tt*.9));
        vec3 w=blob(uv,p1,vec3(.80,.72,.90),.18)+blob(uv,p2,vec3(.95,.79,.87),.16)+blob(uv,p3,vec3(1.),.10)+blob(uv,p4,vec3(.73,.65,.86),.12);
        float k=blob(uv,p1,vec3(1.),.18).x+blob(uv,p2,vec3(1.),.16).x+blob(uv,p3,vec3(1.),.10).x+blob(uv,p4,vec3(1.),.12).x;
        vec3 col=mix(base,w/max(k,.0001),clamp(k,0.,1.));
        gl_FragColor=vec4(col,1.);}`;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(pr, "r"), ut = gl.getUniformLocation(pr, "t");
    const size = () => { const d = Math.min(devicePixelRatio, 1.5); c.width = innerWidth * d; c.height = innerHeight * d; gl.viewport(0, 0, c.width, c.height); };
    size(); addEventListener("resize", size);
    const draw = ms => { gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, ms / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!still) requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
  };
  const FX = { 10: startFog, 11: startWaves, 12: startMesh };
  if (FX[root.dataset.bg]) FX[root.dataset.bg]();
  // ?pick をつけると、画面の下に切り替えボタンが出る（飾り・スマホの最初の画面を1ページで見比べる）
  if (q.has("pick") || q.has("deco") || q.has("sp") || q.has("bg")) {
    const DECO = { 1: "1 線のアーチ", 2: "2 光の玉", 3: "3 きらめき", 4: "4 円と点", 5: "5 アーチ＋きらめき" };
    const SP = { "": "今の形", a: "A 縦に伸ばす", b: "B 大きく重ねる", c: "C 文字で埋める" };
    const bar = document.createElement("div");
    bar.className = "nav-switch nav-switch--pick";
    const row = (title, key, items) => {
      const r = document.createElement("div");
      r.className = "nav-switch__row";
      const label = document.createElement("span");
      label.textContent = title;
      r.append(label);
      Object.keys(items).forEach(k => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = items[k];
        b.classList.toggle("is-on", (root.dataset[key] || "") === k);
        b.addEventListener("click", () => {
          if (k) root.dataset[key] = k; else delete root.dataset[key];
          r.querySelectorAll("button").forEach(x => x.classList.toggle("is-on", x === b));
          const u = new URLSearchParams(location.search);
          u.set("pick", ""); if (k) u.set(key, k); else u.delete(key);
          history.replaceState(null, "", "?" + u.toString().replace(/=(&|$)/g, "$1"));
          // 5〜8 はページ全体の後ろに絵を描くので、切り替えたら読み込み直す
          if (key === "bg") { location.reload(); return; }
        });
        r.append(b);
      });
      return r;
    };
    const wide = matchMedia("(min-width: 901px)").matches;
    const BG = { 10: "10 霧", 11: "11 波の面", 12: "12 色が混ざる" };
    // 見比べるとき以外は小さくたためるように
    const fold = document.createElement("button");
    fold.type = "button"; fold.className = "nav-switch__fold";
    const setFold = on => { bar.classList.toggle("is-folded", on); fold.textContent = on ? "切り替えを開く" : "たたむ"; sessionStorage.setItem("pickFold", on ? "1" : ""); };
    fold.addEventListener("click", () => setFold(!bar.classList.contains("is-folded")));
    // 下地を背景全体に敷くと最初の画面の飾り（光の玉）は隠れるので、PCでは「飾り」の切り替えは出さない
    bar.append(fold, row("下地", "bg", BG));
    if (!wide) bar.append(row("最初の画面", "sp", SP));
    setFold(sessionStorage.getItem("pickFold") === "1");
    document.body.append(bar);
  }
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

  // スマホ用メニューの写真：開いている間だけ7秒ごとに切り替える。閉じたら止めて、次は1枚目から
  // 動きを減らす設定の人には切り替えない（1枚目のまま）
  const menuBox = $(".sp-menu__photo");
  const menuImgs = menuBox ? $$("img", menuBox) : [];
  let slideTimer = 0, slideIdx = 0, resetTimer = 0;
  const showSlide = (i, instant) => {
    if (instant) menuBox.classList.add("no-fade");
    menuImgs.forEach((img, k) => img.classList.toggle("is-on", k === i));
    if (instant) { void menuBox.offsetWidth; menuBox.classList.remove("no-fade"); }
    slideIdx = i;
  };
  const slides = run => {
    if (!menuImgs.length) return;
    clearInterval(slideTimer); clearTimeout(resetTimer);
    if (run) {
      showSlide(0, true); // 閉じてすぐ開き直したときも、1枚目から
      if (menuImgs.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // 開いてすぐは1枚目をゆっくり見せ、最初の切り替えは7秒後。そのあとも7秒ごとに次へ（フェードは1.8秒）
        slideTimer = setInterval(() => showSlide((slideIdx + 1) % menuImgs.length), 7000);
      }
    } else {
      // 閉じるときは、写真が消えきってから（.2s）こっそり1枚目に戻す
      resetTimer = setTimeout(() => showSlide(0, true), 300);
    }
  };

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
    slides(open && !isA());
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
  $$(".reveal-photo, [data-sequence], .ls__photo[data-fade]").forEach(el => io.observe(el));

  // プロフィール：円が広がる中心を、写真の中の顔の位置（data-focus="横% 縦%"）に合わせる
  // object-fit: cover と object-position から、枠の中で顔がどこに見えているかを計算する
  const setFocus = () => $$("img[data-focus]").forEach(img => {
    if (!img.naturalWidth) return;
    const [fx, fy] = img.dataset.focus.split(" ").map(Number);
    const bw = img.clientWidth, bh = img.clientHeight;
    const k = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
    const w = img.naturalWidth * k, h = img.naturalHeight * k;
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    img.style.setProperty("--fx", ((bw - w) * px + w * fx / 100) + "px");
    img.style.setProperty("--fy", ((bh - h) * py + h * fy / 100) + "px");
  });
  $$("img[data-focus]").forEach(img => img.complete ? setFocus() : img.addEventListener("load", setFocus));
  addEventListener("resize", setFocus);

  // レッスン：スクロールに合わせて、写真を枠の中でゆっくり上下に動かす（枠の高さの ±6% まで）
  const pars = $$(".ls__photo[data-parallax]");
  if (pars.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let ticking = false;
    const update = () => {
      ticking = false;
      pars.forEach(box => {
        const r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height); // -0.5〜0.5
        box.querySelector("img").style.setProperty("--py", (p * r.height * .12).toFixed(1) + "px");
      });
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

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

  // 講座の様子（流れる写真）：指で触れている間は止める
  $$(".rs__marquee").forEach(mq => {
    mq.addEventListener("touchstart", () => mq.classList.add("is-paused"), { passive: true });
    ["touchend", "touchcancel"].forEach(ev => mq.addEventListener(ev, () => mq.classList.remove("is-paused"), { passive: true }));
  });

  // フォーム：かんたんな入力チェックと、送信後の案内（送信先は未接続）
  const form = $(".form");
  if (form) form.addEventListener("submit", e => {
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
