// パーソナルビューティーレッスン LP：動き
(() => {
  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ヘッダー：少しスクロールしたら背景をつける
  const header = $(".hd");
  const onScroll = () => header.classList.toggle("is-solid", scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // 動かすのは、最初の画面の写真・見出しと、料金カードだけ。画面に入ったら1回だけ
  // 料金カードは画面に入った時点で始める（遅れて0.2秒後に出る。薄いまま通り過ぎないよう、入る前に待たせない）
  // 最初の画面の写真は、読み込み終わってから縮め始める（読み込み中に動きが進んでしまわないように）
  const start = el => {
    const img = el.matches("[data-reveal]") && $("img", el);
    if (img && !img.complete) { img.addEventListener("load", () => el.classList.add("is-in"), { once: true }); img.addEventListener("error", () => el.classList.add("is-in"), { once: true }); return; }
    el.classList.add("is-in");
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    start(en.target);
    io.unobserve(en.target);
  }));
  $$("[data-reveal], [data-lines], [data-rise]").forEach(el => io.observe(el));

  // スマホ：最初の画面の情報行（名古屋｜対面｜150分｜料金）が見えなくなったら、画面の下に申し込みボタンを出す（最後の申し込み欄が見えている間は隠す）
  const bar = $(".fixed-cta");
  const barLink = $("a", bar);
  const vis = { hero: true, closing: false };
  const syncBar = () => {
    const show = !vis.hero && !vis.closing;
    bar.classList.toggle("is-show", show);
    bar.setAttribute("aria-hidden", !show);
    barLink.tabIndex = show ? 0 : -1;
  };
  const barIO = new IntersectionObserver(entries => {
    // 最初の画面の情報行は「まだ下にある（読み込み直後）」間も出さない。上へ通り過ぎてから出す
    entries.forEach(en => { const k = en.target.dataset.watch; vis[k] = en.isIntersecting || (k === "hero" && en.boundingClientRect.top > 0); });
    syncBar();
  });
  $(".hero__info").dataset.watch = "hero";
  $(".closing__btn").dataset.watch = "closing";
  barIO.observe($(".hero__info"));
  barIO.observe($(".closing__btn"));

  // 背景：淡ラベンダー〜ピンクの大きな色のかたまりが、ゆっくり混ざり合う（HPの ?bg=12 と同じ自作のWebGL）
  // 速さは tt=t*.18（HPの .12 の1.5倍。色と動き方は同じ）。動きを減らす設定の人には、1枚だけ描いて止める
  const fx = document.createElement("div");
  fx.id = "bg-fx"; fx.setAttribute("aria-hidden", "true");
  document.body.prepend(fx);
  const c = document.createElement("canvas"); fx.append(c);
  const gl = c.getContext("webgl");
  if (!gl) return;
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;uniform vec2 r;uniform float t;
    vec3 blob(vec2 uv,vec2 c,vec3 col,float s){float d=length(uv-c);return col*exp(-d*d/s);}
    void main(){vec2 uv=gl_FragCoord.xy/r;uv.x*=r.x/r.y;float a=r.x/r.y;float tt=t*.18;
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
  const draw = ms => { gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, ms / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!still) requestAnimationFrame(draw); };
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); c.width = innerWidth * d; c.height = innerHeight * d; gl.viewport(0, 0, c.width, c.height); if (still) draw(0); };
  size(); addEventListener("resize", size);
  requestAnimationFrame(draw);
})();
