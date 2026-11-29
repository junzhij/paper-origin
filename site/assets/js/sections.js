/* =========================================================================
   sections.js — 每屏的签名动效与交互（按页面顺序初始化：pin 的先后影响位置计算）
   ========================================================================= */
(function () {
  'use strict';
  var $ = LY.$, $$ = LY.$$, NS = 'http://www.w3.org/2000/svg';
  var stateText = function (s) { return s.to ? s.from + ' → ' + s.to : s.from; };
  var mid = function (a) { return (a[0] + a[1]) / 2; };

  /* ======================= 0 · 首屏：树皮 → 纤维 → 纸 ======================= */
  function initHero() {
    var sec = $('#s0'), svg = $('.hero-svg', sec), BARK = 'assets/img/bark.webp', art = GEN.barkArt(7, { idp: 'hero', tex: BARK });
    svg.innerHTML = art.markup;
    var plates = LY.parts(svg, 'plate'), cracks = LY.parts(svg, 'crack'), fibers = LY.parts(svg, 'fiber');
    var clipC = svg.querySelector('#hero-sheet-clip circle');
    var memo = $('.hero-memo', sec), hint = $('.hero-hint', sec), replay = $('.hero-replay', sec);

    if (LY.reduced) {           /* 静态并排两图，保证意思不丢 */
      var dip = GEN.barkArt(7, { idp: 'dip', tex: BARK });   /* 另起 id 前缀，免得和首屏那份重名 */
      $('.hero-diptych', sec).innerHTML =
        '<figure><svg viewBox="40 150 720 200">' + dip.platesMarkup + '</svg><figcaption>树皮</figcaption></figure>' +
        '<span class="arrow">→</span>' +
        '<figure><svg viewBox="100 130 600 240">' + dip.sheetMarkup + '</svg><figcaption>纸</figcaption></figure>';
      return;
    }

    LY.intro.then(function () {
      gsap.from($$('.hero-title .line-in', sec), { yPercent: 110, duration: 1.5, ease: 'lao', stagger: 0.1 });
      gsap.from([$('.tag', sec), $('.hero-sub', sec)], { y: 16, opacity: 0, duration: 1, ease: 'lao', delay: 0.5, stagger: 0.1 });
    });

    var memoChars = LY.split(memo);
    gsap.set(cracks, { drawSVG: '0%' });
    gsap.set(memoChars, { opacity: 0.12 });
    gsap.set(fibers, { transformOrigin: '50% 50%' });

    var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.to(hint, { opacity: 0, duration: 0.05 }, 0.02)
      .to(cracks, { drawSVG: '100%', duration: 0.15, stagger: 0.006 }, 0)
      .to(plates, {
        x: function (i, el) { return (el.dataset.cx - 400) * 0.05 + (i % 2 ? 4 : -4); },
        y: function (i) { return (i % 2 ? -1 : 1) * (8 + i * 2); },
        rotation: function (i) { return (i % 2 ? 1 : -1) * (2 + (i % 3) * 1.5); },
        transformOrigin: '50% 50%', duration: 0.2
      }, 0.15)
      .to(cracks, { opacity: 0, duration: 0.08 }, 0.33)
      .to(plates, { opacity: 0, duration: 0.16, stagger: 0.012 }, 0.36)
      .to(clipC, { attr: { r: 480 }, duration: 0.3 }, 0.62)
      .to(fibers, { opacity: 0.3, duration: 0.08 }, 0.86)
      .to(memoChars, { opacity: 1, duration: 0.05, stagger: 0.004 }, 0.9);
    fibers.forEach(function (f, i) {
      tl.to(f, { x: +f.dataset.fx, y: +f.dataset.fy, rotation: +f.dataset.fr, duration: 0.24 }, 0.36 + i * 0.002);
      tl.to(f, { attr: { d: f.dataset.flat }, x: 0, y: 0, rotation: 0, duration: 0.28 }, 0.62 + i * 0.002);
    });

    /* —— 悬停：指针在树皮上，就在那一处"揭开"一小块外皮，露出底下浅色的内皮和纤维。
          边口参差，像撕开的；指针一动，底下松散的细纤维跟着轻轻晃；离开就合上。
          往下滚、树皮开始散开后不再出现。只在鼠标 / 触控板时启用。 —— */
    if (LY.mq.fine.matches) (function () {
      var pin = $('.hero-pin', sec), platesG = LY.part(svg, 'plates'), cracksG = LY.part(svg, 'cracks');
      var plateD = plates.map(function (g) { return g.querySelector('path').getAttribute('d'); }).join(' ');
      var rr = GEN.rng(23), fine = '', k;
      for (k = 0; k < 170; k++) fine += '<path' + (k % 3 ? '' : ' class="l"') + ' d="' + GEN.fiber(rr, 60 + rr() * 620, 176 + rr() * 150, 40 + rr() * 150, (rr() - 0.5) * 0.12, 0.08) + '"/>';
      var BOX = 'maskUnits="userSpaceOnUse" x="-100" y="-100" width="1000" height="700"';
      svg.querySelector('defs').insertAdjacentHTML('beforeend',
        '<filter id="hh-f" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1000" height="700">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".05 .035" numOctaves="3" seed="11" result="t"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="t" scale="24" xChannelSelector="R" yChannelSelector="G"/></filter>' +
        '<mask id="hh-out" ' + BOX + '><rect x="-100" y="-100" width="1000" height="700" fill="#fff"/><ellipse class="hh" rx="0" ry="0" fill="#000" filter="url(#hh-f)"/></mask>' +
        '<mask id="hh-in" ' + BOX + '><ellipse class="hh" rx="0" ry="0" fill="#fff" filter="url(#hh-f)"/></mask>' +
        '<radialGradient id="hh-g"><stop offset=".5" stop-color="#4a2e18" stop-opacity="0"/><stop offset="1" stop-color="#4a2e18" stop-opacity=".38"/></radialGradient>' +
        '<clipPath id="hh-clip"><path d="' + plateD + '"/></clipPath>');
      /* 内皮：浅色底 + 密的细纤维，只在"洞"里看得见；原有的长纤维（往下滚会散开的那些）也从洞里露出来 */
      LY.part(svg, 'inner').insertAdjacentHTML('beforebegin',
        '<g class="hero-bast" mask="url(#hh-in)" clip-path="url(#hh-clip)"><path class="hb-fill" d="' + plateD + '"/>' +
        '<g class="hb-fibers">' + fine + '</g></g>');
      cracksG.insertAdjacentHTML('afterend',
        '<g class="hero-peel" clip-path="url(#hh-clip)" mask="url(#hh-in)"><ellipse class="hh hb-shade" rx="0" ry="0" fill="url(#hh-g)"/></g>' +
        '<g class="hero-peel" clip-path="url(#hh-clip)"><ellipse class="hh hb-rim" rx="0" ry="0" filter="url(#hh-f)"/></g>');
      var holes = $$('.hh', svg), fibs = $('.hb-fibers', svg);
      var st = { x: 400, y: 250, r: 0 }, open = false, last = null;
      var apply = function () {
        var r0 = Math.max(0, st.r);                                     /* 顺着树皮纹理撕：横向长、纵向短 */
        holes.forEach(function (c) { c.setAttribute('cx', st.x.toFixed(1)); c.setAttribute('cy', st.y.toFixed(1)); c.setAttribute('rx', (r0 * 1.4).toFixed(1)); c.setAttribute('ry', (r0 * 0.82).toFixed(1)); });
      };
      var qx = gsap.quickTo(st, 'x', { duration: 0.45, ease: 'power3', onUpdate: apply });
      var qy = gsap.quickTo(st, 'y', { duration: 0.45, ease: 'power3', onUpdate: apply });
      var fx = gsap.quickTo(fibs, 'x', { duration: 0.9, ease: 'power3' }), fy = gsap.quickTo(fibs, 'y', { duration: 0.9, ease: 'power3' });
      var calm = gsap.delayedCall(0.15, function () { fx(0); fy(0); }).pause();
      var setOpen = function (on) {
        if (on === open) return;
        open = on;
        if (on) { platesG.setAttribute('mask', 'url(#hh-out)'); cracksG.setAttribute('mask', 'url(#hh-out)'); }
        gsap.to(st, { r: on ? 60 : 0, duration: on ? 0.7 : 0.45, ease: on ? 'back.out(1.6)' : 'power2.in', overwrite: 'auto', onUpdate: apply,
          onComplete: function () { if (!open) { platesG.removeAttribute('mask'); cracksG.removeAttribute('mask'); } } });
        if (!on) last = null;
      };
      var awake = function () { return tl.progress() < 0.02; };
      pin.addEventListener('pointermove', function (e) {
        if (!awake()) { setOpen(false); return; }
        var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        var p = pt.matrixTransform(svg.getScreenCTM().inverse());
        var onBark = p.x > 60 && p.x < 740 && p.y > 165 && p.y < 335;
        if (onBark && !open) { st.x = p.x; st.y = p.y; apply(); }      /* 从指针落下的地方揭开 */
        qx(p.x); qy(p.y);
        if (last) { fx(LY.clamp((p.x - last.x) * 0.6, -10, 10)); fy(LY.clamp((p.y - last.y) * 0.6, -6, 6)); calm.restart(true); }
        last = p;
        setOpen(onBark);
      });
      pin.addEventListener('pointerleave', function () { setOpen(false); });
      window.addEventListener('scroll', function () { if (open && !awake()) setOpen(false); }, { passive: true });
    })();

    if (LY.full()) {
      ScrollTrigger.create({
        trigger: sec, start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 1.8); },
        pin: true, scrub: 1, animation: tl, invalidateOnRefresh: true
      });
    } else {                   /* 平板 / 手机：不 pin，进入后自动播放一次 */
      var play = function () {
        tl.progress(0);
        gsap.to(tl, { progress: 1, duration: 3.2, ease: 'power1.inOut', onComplete: function () { replay.hidden = false; } });
      };
      LY.intro.then(function () { ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: play }); });
      replay.addEventListener('click', function () { replay.hidden = true; play(); });
    }
  }

  /* ======================= 1 · 先猜一猜 ======================= */
  /* 卡面 = 一张"龙游皮纸"，外形随原料变：
     树皮 → 撕下的皮条（粗毛边、两头带纤维须）；竹子 → 一截竹筒（竹节鼓起、斜口）；
     麻 → 一束麻（上下两端梳开的须）；棉花 → 一朵云状棉团（圆鼓的瓣）。
     纸面都是同一种纸：稀疏长纤维 + 若有若无的斑驳；正反面 seed 不同，形状也略不同。 */
  var f1 = function (v) { return Math.round(v * 10) / 10; };
  var SHAPES = {
    'q-bark': function (r, seed) {
      var d = GEN.deckle(10, 12, 280, 376, { amp: 7, step: 9, seed: seed }), hair = '';
      for (var k = 0; k < 14; k++) {                       /* 两头撕口处露出的纤维须 */
        var top = k % 2, x = 24 + r() * 252, y = top ? 14 : 386;
        hair += '<path d="' + GEN.fiber(r, x, y, 10 + r() * 16, (top ? -1 : 1) * (Math.PI / 2 + (r() - .5) * .9), .6) + '"/>';
      }
      return { d: d, extra: '<g class="gp-hair">' + hair + '</g>', grain: 0.6 };
    },
    'q-bamboo': function (r) {
      var L = 22, R = 278, T = 26, B = 378, nodes = [128 + r() * 16, 258 + r() * 16];
      var side = function (x, dir, fromY, toY) {           /* 竹筒侧边：竹节处向外鼓，节下略收 */
        var pts = '', st = fromY < toY ? 6 : -6;
        for (var y = fromY; st > 0 ? y <= toY : y >= toY; y += st) {
          var b = 0;
          nodes.forEach(function (n) { var t = (y - n) / 9; b += 5 * Math.exp(-t * t) - 1.6 * Math.exp(-Math.pow((y - n - 16) / 10, 2)); });
          pts += ' L' + f1(x + dir * b) + ' ' + f1(y);
        }
        return pts;
      };
      var d = 'M' + L + ' ' + (T + 8) + ' Q150 ' + (T - 14) + ' ' + R + ' ' + (T - 4) +      /* 斜切的上口 */
        side(R, 1, T, B) + ' Q150 ' + (B + 12) + ' ' + L + ' ' + (B + 2) + side(L, -1, B, T) + 'Z';
      var ring = nodes.map(function (n) {
        return '<path d="M' + (L - 4) + ' ' + f1(n) + ' Q150 ' + f1(n + 7) + ' ' + (R + 4) + ' ' + f1(n) + '"/>' +
               '<path class="hl" d="M' + (L + 6) + ' ' + f1(n + 5) + ' Q150 ' + f1(n + 12) + ' ' + (R - 6) + ' ' + f1(n + 5) + '"/>';
      }).join('');
      return { d: d, extra: '<g class="gp-node">' + ring + '</g>', grain: Math.PI / 2 };
    },
    'q-hemp': function (r) {
      var L = 18, R = 282, d = 'M' + L + ' 30', x, k;
      for (x = L; x < R; x += 7 + r() * 4) {              /* 上端：梳开的麻须（细长尖） */
        d += ' L' + f1(x + 2) + ' ' + f1(4 + r() * 16) + ' L' + f1(Math.min(x + 6, R)) + ' ' + f1(24 + r() * 8);
      }
      for (k = 30; k <= 370; k += 10) d += ' L' + f1(R + Math.sin(k / 37) * 4) + ' ' + k;
      for (x = R; x > L; x -= 7 + r() * 4) {              /* 下端 */
        d += ' L' + f1(x - 2) + ' ' + f1(396 - r() * 16) + ' L' + f1(Math.max(x - 6, L)) + ' ' + f1(368 + r() * 8);
      }
      for (k = 370; k >= 30; k -= 10) d += ' L' + f1(L + Math.sin(k / 41 + 2) * 4) + ' ' + k;
      return { d: d + 'Z', extra: '', grain: Math.PI / 2 + 0.08 };
    },
    'q-cotton': function (r) {
      var L = 30, T = 30, R = 270, B = 370, pts = [], i, d;
      var edge = function (x0, y0, x1, y1) {              /* 沿矩形一边取若干点 */
        var len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 52));
        for (var k = 0; k < n; k++) { var t = (k + (k ? (r() - .5) * .3 : 0)) / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); }
      };
      edge(L, T, R, T); edge(R, T, R, B); edge(R, B, L, B); edge(L, B, L, T);
      d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
      for (i = 1; i <= pts.length; i++) {                 /* 每两点之间一个向外鼓的圆瓣 */
        var p = pts[i % pts.length], q = pts[i - 1], half = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2;
        var rad = half * (1.02 + r() * 0.25);
        d += ' A' + f1(rad) + ' ' + f1(rad) + ' 0 0 1 ' + f1(p[0]) + ' ' + f1(p[1]);
      }
      return { d: d + 'Z', extra: '', grain: null };
    }
  };

  function paperCard(seed, kind, lit) {
    var r = GEN.rng(seed), id = 'gp' + seed, fib = '', sh = (SHAPES[kind] || SHAPES['q-bark'])(r, seed);
    for (var k = 0; k < 30; k++) {                         /* 纤维方向：竹、麻顺着纵向；棉花随意 */
      var ang = sh.grain === null ? r() * Math.PI : sh.grain + (r() - 0.5) * (sh.grain === 0.6 ? 1.4 : 0.35);
      fib += '<path d="' + GEN.fiber(r, 10 + r() * 280, 10 + r() * 380, 50 + r() * 150, ang, 0.35) + '"/>';
    }
    var sheet = sh.d;
    return '<svg class="gcard-paper gp-' + kind + '" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><clipPath id="' + id + '"><path d="' + sheet + '"/></clipPath>' +
      /* 悬停时的"侧光"：一束跟着指针走的柔光（cx/cy 由 initGuess 改），同一束光也做遮罩，
         只让光圈里的纤维显出来——像把纸斜对着窗，纤维一根根亮起来 */
      (lit ? '<radialGradient id="' + id + 'g" class="gp-light" gradientUnits="userSpaceOnUse" cx="150" cy="110" r="190">' +
        '<stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="400"><rect width="300" height="400" fill="url(#' + id + 'g)"/></mask>' +
        /* 染色的边：用噪声把圆边推得参差，像颜料顺着纤维洇开 */
        '<filter id="' + id + 'd" filterUnits="userSpaceOnUse" x="-60" y="-60" width="420" height="520">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".024 .03" numOctaves="3" seed="' + (seed + 7) + '" result="t"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="t" scale="38" xChannelSelector="R" yChannelSelector="G"/></filter>' +
        /* 吃色不匀：纸上浅一块深一块（只在染过的地方看得出来） */
        '<filter id="' + id + 'w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018 .026" numOctaves="4" seed="' + (seed + 3) + '"/>' +
        '<feColorMatrix values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .94  1.6 0 0 0 -.72"/></filter>' : '') +
      '<filter id="' + id + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05 .08" numOctaves="3" seed="' + seed + '"/>' +
      '<feColorMatrix values="0 0 0 0 .48  0 0 0 0 .34  0 0 0 0 .22  0 0 0 .9 -.32"/></filter></defs>' +
      '<path class="gp-sheet" d="' + sheet + '"/>' +
      '<g clip-path="url(#' + id + ')"><rect width="300" height="400" filter="url(#' + id + 'n)" opacity=".32"/>' +
      (lit ? '<g class="gp-dye" filter="url(#' + id + 'd)"><circle class="gp-dye-c" cx="150" cy="200" r="0"/><circle class="gp-dye-tide" cx="150" cy="200" r="0"/></g>' +
        '<rect class="gp-blot" width="300" height="400" filter="url(#' + id + 'w)"/>' : '') +
      '<g class="gp-fibers">' + fib + '</g>' +
      (sh.extra.indexOf('gp-node') > -1 ? sh.extra : '') +
      (lit ? '<g class="gp-lit" mask="url(#' + id + 'm)">' + fib + '</g><rect class="gp-sheen" width="300" height="400" fill="url(#' + id + 'g)"/>' : '') + '</g>' +
      '<path class="gp-edge" d="' + sheet + '"/>' + (sh.extra.indexOf('gp-hair') > -1 ? sh.extra : '') + '</svg>';
  }

  function initGuess() {
    var g = SITE.guess, sec = $('#s1'), wrap = $('.guess-cards', sec), fb = $('.guess-feedback', sec), more = $('.guess-more', sec);
    wrap.innerHTML = g.options.map(function (o, i) {
      return '<button type="button" class="gcard flip gk-' + o.icon + '" role="radio" aria-checked="false" tabindex="' + (i ? -1 : 0) + '" data-key="' + o.key + '">' +
        '<span class="flip-inner">' +
          '<span class="face front">' + paperCard(31 + i * 2, o.icon, true) + '<span class="gcard-key" aria-hidden="true">' + o.key + '</span>' +
            '<img class="gcard-icon" src="assets/img/' + o.icon + '.webp" alt="" draggable="false">' +
            '<span class="gcard-label">' + o.label + '</span></span>' +
          '<span class="face back" aria-hidden="true">' + paperCard(32 + i * 2, o.icon) + '<span class="gcard-label sm">' + o.label + '</span>' +
            '<span class="gcard-back">' + o.back + '</span>' + (o.src ? '<cite class="src">' + o.src + '</cite>' : '') +
            '<svg class="mark" viewBox="0 0 60 48"><path/></svg></span>' +
        '</span></button>';
    }).join('');
    var cards = $$('.gcard', wrap), done = false, tilt = LY.mq.fine.matches && !LY.reduced;

    var choose = function (key) {
      if (done) return; done = true;
      var right = key === g.answer;
      var chosen = cards.filter(function (c) { return c.dataset.key === key; })[0];
      var ans = cards.filter(function (c) { return c.dataset.key === g.answer; })[0];
      if (!LY.session.get('ly-first-guess')) LY.session.set('ly-first-guess', key);
      cards.forEach(function (c) {
        c.setAttribute('aria-checked', String(c === chosen)); c.setAttribute('aria-disabled', 'true'); c.classList.add('is-done');
        gsap.to(c, { rotationX: 0, rotationY: 0, y: 0, duration: 0.3 });
        gsap.to($$('.gcard-icon, .front .gcard-label, .gcard-key', c), { x: 0, y: 0, scale: 1, duration: 0.3 });
      });
      [chosen].concat(cards.filter(function (c) { return c !== chosen; })).forEach(function (c, k) {
        gsap.to($('.flip-inner', c), { rotationY: 180, duration: LY.reduced ? 0 : 1.2, ease: 'lao', delay: LY.reduced ? 0 : k * 0.16 });
      });
      var base = LY.reduced ? 0 : 1.1;
      LY.drawMark($('.mark', chosen), right, base);
      if (!right) LY.drawMark($('.mark', ans), true, base + 0.3);
      var o = g.options.filter(function (x) { return x.key === key; })[0];
      fb.innerHTML = right ? '没错。' + o.back : o.back + ' 龙游皮纸的“皮”，指的是<em class="kai">树皮</em>。';
      more.hidden = false;
      LY.refresh();
    };

    cards.forEach(function (c, i) {
      c.addEventListener('click', function () { choose(c.dataset.key); });
      c.addEventListener('keydown', function (e) {
        var j = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % cards.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + cards.length) % cards.length;
        if (j > -1) { e.preventDefault(); c.tabIndex = -1; cards[j].tabIndex = 0; cards[j].focus(); }
      });
      if (tilt) {
        /* 悬停：一张纸被轻轻拈起来——
           ① 纸面随指针微倾；② 光从指针处斜照，纤维在光圈里亮起；③ 投影落在背光一侧、离地越高越虚；
           ④ 图标、文字、字母分三层视差，图标离纸最"高"。所有量都由同一个缓动对象插值，步调一致。 */
        var grad = $('.front .gp-light', c), icon = $('.gcard-icon', c), label = $('.front .gcard-label', c), keyEl = $('.gcard-key', c);
        var st = { px: 0.5, py: 0.3, h: 0 }, apply = function () {
          var dx = st.px - 0.5, dy = st.py - 0.5;
          grad.setAttribute('cx', (st.px * 300).toFixed(1)); grad.setAttribute('cy', (st.py * 400).toFixed(1));
          c.style.setProperty('--sx', (-dx * 16 * st.h).toFixed(2) + 'px');
          c.style.setProperty('--sy', (4 + (10 - dy * 10) * st.h).toFixed(2) + 'px');
          c.style.setProperty('--sb', (6 + 18 * st.h).toFixed(2) + 'px');
          if (done) return;
          gsap.set(c, { rotationY: dx * 8 * st.h, rotationX: -dy * 8 * st.h, y: -7 * st.h, transformPerspective: 900 });
          gsap.set(icon, { x: dx * 14 * st.h, y: dy * 10 * st.h - 4 * st.h, scale: 1 + 0.035 * st.h });
          gsap.set(label, { x: dx * 5 * st.h, y: dy * 3 * st.h });
          gsap.set(keyEl, { x: dx * 3 * st.h, y: dy * 2 * st.h });
        };
        var to = function (v, d, e) { gsap.to(st, Object.assign({ duration: d, ease: e, overwrite: true, onUpdate: apply }, v)); };

        /* 染色：从指针进入的那一点洇开，铺满整张纸；离开时朝指针离开的方向退回去 */
        var dyeEls = $$('.gp-dye circle', c), dye = { x: 150, y: 200, r: 0 };
        var paintDye = function () { dyeEls.forEach(function (el) { el.setAttribute('cx', dye.x.toFixed(1)); el.setAttribute('cy', dye.y.toFixed(1)); el.setAttribute('r', Math.max(0, dye.r).toFixed(1)); }); };
        var local = function (e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 300, y: (e.clientY - r.top) / r.height * 400 }; };
        var dyeIn = function (p) {
          if (done) return;
          if (dye.r < 4) { dye.x = p.x; dye.y = p.y; }
          var far = Math.max(Math.hypot(p.x, p.y), Math.hypot(300 - p.x, p.y), Math.hypot(p.x, 400 - p.y), Math.hypot(300 - p.x, 400 - p.y));
          gsap.to(dye, { r: far + 60, duration: 1.6, ease: 'power2.out', overwrite: true, onUpdate: paintDye });
        };
        var farFrom = function (x, y) { return Math.max(Math.hypot(x, y), Math.hypot(300 - x, y), Math.hypot(x, 400 - y), Math.hypot(300 - x, 400 - y)); };
        var dyeOut = function (p, d) {
          dye.r = Math.min(dye.r, farFrom(dye.x, dye.y) + 30);   /* 先去掉盖在纸外的那一圈，退色立刻可见 */
          gsap.to(dye, { x: p.x, y: p.y, r: 0, duration: d || 1, ease: 'power2.out', overwrite: true, onUpdate: paintDye });
        };
        c.addEventListener('pointerenter', function (e) { if (done) return; c.classList.add('is-lifted'); dyeIn(local(e)); });
        c.addEventListener('pointerleave', function (e) { dyeOut(local(e)); });
        c.addEventListener('focus', function () { if (!done && c.matches(':focus-visible')) { c.classList.add('is-lifted'); dyeIn({ x: 150, y: 330 }); } });
        c.addEventListener('blur', function () { if (!c.matches(':hover')) { c.classList.remove('is-lifted'); dyeOut({ x: 150, y: 400 }); } });
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect();
          to({ px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height, h: done ? 0 : 1 }, 0.55, 'power3.out');
        });
        c.addEventListener('pointerleave', function () { c.classList.remove('is-lifted'); to({ px: 0.5, py: 0.3, h: 0 }, 1.1, 'elastic.out(1, 0.75)'); });
        c.addEventListener('click', function () {   /* 翻面前把纸"放下"，图层归位，颜色退去 */
          c.classList.remove('is-lifted'); to({ h: 0 }, 0.35, 'power2.out'); dyeOut({ x: dye.x, y: dye.y }, 0.5);
        });
      }
    });

    if (!LY.reduced) {
      gsap.from(cards, {
        x: function (i, el) { var r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return (w.left + w.width / 2) - (r.left + r.width / 2); },
        rotation: function (i) { return (i - 1.5) * 7; }, opacity: 0, duration: 0.8, ease: 'lao', stagger: 0.08,
        scrollTrigger: { trigger: wrap, start: 'top 82%', once: true }
      });
    }
  }

  /* ======================= 2 · 三十多道工序 ======================= */
  function initThirty() {
    var F = SITE.officialFlow, sec = $('#s2'), wall = $('.wall', sec), nodes = $('.nodes', sec);
    var names = F.pi.map(function (n) { return { n: n, g: 'pi' }; }).concat(F.cheng.map(function (n) { return { n: n, g: 'cheng' }; }));
    wall.innerHTML = names.map(function (x, i) { return '<li class="wall-item is-' + x.g + '" data-node="' + F.fold[i] + '">' + x.n + '</li>'; }).join('');
    nodes.innerHTML = SITE.steps.map(function (s, i) {
      return '<li class="node"><span class="node-dot" aria-hidden="true"></span><span class="node-no">' + '①②③④⑤⑥'[i] + '</span><span class="node-word">' + s.word + '</span></li>';
    }).join('');
    $('[data-flow="pi"]', sec).textContent = F.pi.join(' → ');
    $('[data-flow="cheng"]', sec).textContent = F.cheng.join(' → ');
    LY.marquee($('.marquee-tools', sec), SITE.tools.join(' · ') + ' · ', 3);
    LY.accordion($('.acc-btn', sec), $('#flow-full'));
    if (LY.reduced) return;

    $$('.num[data-count]', sec).forEach(function (el) {
      var o = { v: 0 }, to = +el.dataset.count;
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
        el.textContent = '0';
        gsap.to(o, { v: to, duration: 1.5, ease: 'expo.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
        gsap.from(el.nextElementSibling, { scale: 0, duration: 0.9, ease: 'elastic.out(1,.7)', delay: 1.0 });
      } });
    });
    var nw = $('.num-word', sec);
    gsap.from(LY.split(nw), { yPercent: 100, opacity: 0, duration: 1, ease: 'lao', stagger: 0.06, scrollTrigger: { trigger: nw, start: 'top 88%', once: true } });

    /* 名墙折叠：进入时一次性播放；滚回上方重置，再进入重播 */
    var items = $$('.wall-item', wall), nodeEls = $$('.node', nodes), line = $('.nodes-line path', sec);
    var center = function (el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    var tl = gsap.timeline({ paused: true });
    tl.set(line, { drawSVG: '0%' })
      .to({}, { duration: 0.6 })
      .to(items, {
        x: function (i, el) { return center(nodeEls[+el.dataset.node])[0] - center(el)[0]; },
        y: function (i, el) { return center(nodeEls[+el.dataset.node])[1] - center(el)[1]; },
        scale: 0.3, opacity: 0, duration: 1, ease: 'lao', stagger: 0.015
      })
      .fromTo(nodeEls, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1,.7)', stagger: 0.06 }, '-=0.55')
      .to(line, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut' }, '-=0.5');
    var run = function () { tl.invalidate().restart(); };
    if (!LY.isPhone()) ScrollTrigger.create({ trigger: wall, start: 'top 55%', onEnter: run, onLeaveBack: function () { tl.pause(0); } });
    var fbtn = $('.fold-btn', sec);
    fbtn.addEventListener('click', function () { run(); fbtn.textContent = '再看一次'; });
  }

  /* ======================= 3 · 树皮变纸 6 步（滚筒） ======================= */
  var PICTO = {
    1: function (r) {
      return gsap.fromTo(LY.part(r, 'strip'), { rotation: 0 }, { rotation: -25, svgOrigin: '62 116', duration: 0.7, ease: 'lao', yoyo: true, repeat: 1 });
    },
    2: function (r) {
      var st = $$('path', LY.part(r, 'steam')), b = $$('circle', LY.part(r, 'bubble')), tl = gsap.timeline({ repeat: 1 });
      tl.fromTo(st, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.7, ease: 'fu', stagger: 0.2 })
        .to(st, { drawSVG: '100% 100%', duration: 0.6, ease: 'di', stagger: 0.2 }, '-=0.2')
        .fromTo(b, { y: 0, opacity: 1 }, { y: -34, opacity: 0, duration: 1, ease: 'fu', stagger: 0.25 }, 0)
        .set(st, { drawSVG: '0% 100%' });
      return tl;
    },
    3: function (r) {
      var pe = LY.part(r, 'pestle'), pu = LY.part(r, 'pulp'), tl = gsap.timeline({ repeat: 2 });
      tl.to(pe, { y: -24, duration: 0.35, ease: 'fu' }).to(pe, { y: 0, duration: 0.22, ease: 'di' })
        .fromTo(pu, { scaleY: 1 }, { scaleY: 0.7, svgOrigin: '80 104', duration: 0.08, yoyo: true, repeat: 1 }, '-=0.02');
      return tl;
    },
    4: function (r) {
      var m = LY.part(r, 'mould'), d = $$('circle', LY.part(r, 'drip')), tl = gsap.timeline({ repeat: 1 });
      tl.set(d, { opacity: 0 })
        .to(m, { y: 38, duration: 0.8, ease: 'power1.inOut' })        /* 先慢 */
        .to(m, { y: -6, duration: 0.22, ease: 'power2.out' })         /* 再快 */
        .to(m, { y: 0, x: 6, duration: 0.6, ease: 'fu' })             /* 后缓 */
        .fromTo(d, { y: -10, opacity: 1 }, { y: 26, opacity: 0, duration: 0.6, ease: 'di', stagger: 0.08 }, '-=0.7')
        .to(m, { x: 0, duration: 0.3 });
      return tl;
    },
    5: function (r) {
      var pl = LY.part(r, 'plate'), stk = LY.part(r, 'stack'), w = $$('circle', LY.part(r, 'water')), tl = gsap.timeline({ repeat: 1, yoyo: true });
      tl.to(pl, { y: 7, duration: 0.6, ease: 'lao' })
        .to(stk, { scaleY: 0.85, svgOrigin: '80 140', duration: 0.6, ease: 'lao' }, 0)
        .fromTo(w, { x: 0, opacity: 0 }, { x: function (i) { return i ? 10 : -10; }, opacity: 1, duration: 0.5, ease: 'fu' }, 0.2);
      return tl;
    },
    6: function (r) {
      var br = LY.part(r, 'brush'), sh = LY.part(r, 'sheet'), ht = $$('path', LY.part(r, 'heat')), tl = gsap.timeline();
      tl.fromTo(sh, { scaleX: 0 }, { scaleX: 1, svgOrigin: '40 34', duration: 1, ease: 'lao' })
        .fromTo(br, { x: 0 }, { x: 76, duration: 1, ease: 'lao' }, 0)
        .to(br, { x: 0, duration: 0.4, ease: 'fu' })
        .fromTo(ht, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8, ease: 'fu' }, 0.4);
      return tl;
    }
  };
  function playPicto(svg, n) {
    if (LY.reduced || !svg || !PICTO[n]) return;
    if (svg._tl) svg._tl.progress(1).kill();
    svg._tl = PICTO[n](svg);
  }

  function initDrum() {
    var steps = SITE.steps, sec = $('#s3'), cn = '①②③④⑤⑥';
    $('.steps-list', sec).innerHTML = steps.map(function (s, i) {
      return '<li class="step-card"><div class="step-picto"><svg viewBox="0 0 160 160" aria-hidden="true">' + ART['p' + (i + 1)] + '</svg></div>' +
        '<div class="step-body"><p class="step-no">' + LY.pad(i + 1) + ' / 06</p><h3 class="step-word">' + s.word + '</h3>' +
        '<p class="step-line">' + s.line + '</p><p class="step-state"><span class="chip">' + stateText(s) + '</span></p>' +
        '<p><cite class="src">' + s.src + '</cite></p>' + (s.link ? '<a class="u" href="' + s.link.target + '">' + s.link.label + '</a>' : '') + '</div></li>';
    }).join('');

    if (!LY.full()) {           /* 平板 / 手机：竖排卡片，穿过中线时激活 */
      if (LY.reduced) return;
      $$('.step-card', sec).forEach(function (card, i) {
        ScrollTrigger.create({ trigger: card, start: 'top 60%', end: 'bottom 40%', onToggle: function (s) {
          card.classList.toggle('is-on', s.isActive);
          if (s.isActive) playPicto($('svg', card), i + 1);
        } });
      });
      return;
    }

    var wordsBox = $('.drum-words', sec), strip = $('.picto-strip', sec), sample = $('.sample-svg', sec);
    wordsBox.innerHTML = steps.map(function (s) { return '<p class="drum-word">' + s.word + '</p>'; }).join('');
    strip.innerHTML = steps.map(function (s, i) { return '<li><svg viewBox="0 0 160 160">' + ART['p' + (i + 1)] + '</svg>' + cn[i] + ' ' + s.word + '</li>'; }).join('');
    /* 左下的实物图：每换一步，新图像颜料洇开一样从一角"渗"出来，带一点回弹；旧图下沉、淡出 */
    sample.innerHTML = '<defs><filter id="dmf" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="420">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="3" seed="4" result="t"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="t" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      steps.map(function (s, i) {
        return '<mask id="dm' + i + '" maskUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="420"><circle cx="200" cy="150" r="0" fill="#fff" filter="url(#dmf)"/></mask>';
      }).join('') + '</defs>' +
      steps.map(function (s, i) {
        return '<g data-state="' + i + '" mask="url(#dm' + i + ')"><image href="assets/img/m' + (i + 1) + '.webp" width="400" height="300" preserveAspectRatio="xMidYMid slice"/></g>';
      }).join('');
    var words = $$('.drum-word', wordsBox), lis = $$('li', strip), states = $$('[data-state]', sample);
    var line = $('.drum-line', sec), chip = $('.drum-chip', sec), srcEl = $('.drum-src .src', sec), idxEl = $('.drum-i', sec);
    var R = 0, active = -1, step = 15 * Math.PI / 180;
    var measure = function () { R = words[0].offsetHeight / Math.sin(step); };

    /* 计数：像翻页码一样滚——往下滚，旧数字向上翻走，新数字从下面翻上来并回弹；往回滚则反过来 */
    idxEl.innerHTML = '';
    var rollIdx = function (txt, dir) {
      var old = idxEl.lastElementChild, nu = document.createElement('span');
      nu.className = 'di'; nu.textContent = txt; idxEl.appendChild(nu);
      if (!old) return;
      gsap.fromTo(nu, { yPercent: dir * 105, rotationX: dir * -70, opacity: 0 },
        { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.8)' });
      gsap.to(old, { yPercent: -dir * 105, rotationX: dir * 70, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: function () { old.remove(); } });
    };
    /* 实物图：渗出式切换 */
    var masks = steps.map(function (s, i) { return $('#dm' + i + ' circle', sample); });
    var swapSample = function (i, prev, dir) {
      var g = states[i], img = $('image', g);
      gsap.killTweensOf([masks[i], g, img]);
      gsap.set(g, { opacity: 1, y: 0, scale: 1, svgOrigin: '200 150' });
      sample.appendChild(g);                                              /* 新图放到最上层 */
      if (prev < 0) { masks[i].setAttribute('r', 560); return; }
      var o = dir > 0 ? [70, 250] : [330, 50];                            /* 往下滚从左下角渗出，往回滚从右上角 */
      masks[i].setAttribute('cx', o[0]); masks[i].setAttribute('cy', o[1]);
      gsap.fromTo(masks[i], { attr: { r: 0 } }, { attr: { r: 560 }, duration: 1.4, ease: 'power1.out' });
      gsap.fromTo(img, { scale: 1.1, rotation: dir * -4, svgOrigin: '200 150' }, { scale: 1, rotation: 0, duration: 1.3, ease: 'elastic.out(1, 0.7)' });
      var og = states[prev];
      gsap.to(og, { y: 10, scale: 0.95, svgOrigin: '200 150', opacity: 0, duration: 0.6, delay: 0.3, ease: 'power2.in', onComplete: function () { masks[prev].setAttribute('r', 0); } });
    };
    var setActive = function (i) {
      if (i === active) return;
      var prev = active, dir = i > prev ? 1 : -1;
      active = i; var s = steps[i];
      rollIdx(LY.pad(i + 1), dir);
      swapSample(i, prev, dir);
      line.textContent = s.line;
      gsap.fromTo(line, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'fu', overwrite: true });
      LY.roll(chip, stateText(s));
      srcEl.textContent = s.src;
      lis.forEach(function (li, j) { li.classList.toggle('is-on', j === i); });
      playPicto($('svg', lis[i]), i + 1);
    };
    /* 圆柱公式（B4）：每词 15°，y = R·sin，scaleY = cos */
    var render = function (n) {
      words.forEach(function (w, i) {
        var d = i - n, a = LY.clamp(d * step, -1.5, 1.5), c = Math.cos(a);
        gsap.set(w, { y: R * Math.sin(a), scaleY: c, scaleX: 0.94 + 0.06 * c, opacity: LY.clamp(1 - Math.abs(d) * 0.6, 0, 1) });
      });
      setActive(LY.clamp(Math.round(n), 0, steps.length - 1));
    };
    measure();
    /* 滚得快时，实物图跟着轻轻一歪、一沉，停下来再摆正 */
    var sampleBox = $('.drum-sample', sec);
    var tiltR = gsap.quickTo(sampleBox, 'rotation', { duration: 0.7, ease: 'power3' }), tiltY = gsap.quickTo(sampleBox, 'y', { duration: 0.7, ease: 'power3' });
    var settle = gsap.delayedCall(0.18, function () { tiltR(0); tiltY(0); }).pause();
    var proxy = { n: 0 };
    gsap.to(proxy, {
      n: steps.length - 1, ease: 'none', onUpdate: function () { render(proxy.n); },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 2.7); },
        pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onRefresh: function () { measure(); render(proxy.n); },
        onUpdate: function (self) {
          var v = LY.clamp(self.getVelocity() / 600, -1, 1);
          tiltR(v * -5); tiltY(v * 14); settle.restart(true);
        }
      }
    });
    render(0);
  }

  /* ======================= 4 · 最难的一捞 ======================= */
  /* ======================= 4 · 捞纸：纸浆槽里的"水" =======================
     槽里是一层很稀的纸浆：水 + 悬浮的纤维。画在纸浆槽 SVG 底下的一块 canvas 上。
     · 水流：48×18 的粗网格速度场，每帧 平流 → 涡量增强 → 压力投影（不可压缩）→ 衰减，
       所以水被搅动后会打旋、慢慢平息，而不是被"推平"；
     · 纤维：约 240 根，分远 / 中 / 近三层（近的粗、深、跟水跑得多），随水漂，并慢慢顺着水流方向转过去；
     · 指针在槽里划过 = 用手搅水；划过水面 = 水面起伏；
       纸帘在水里走 = 帘床推水；向上提时，帘上方的纤维落到帘上——提得越急，水越快冲走，落上去的越少。
     只在细指针（鼠标 / 触控板）且未减弱动效时启用；离开视口就停。 */
  function makePulpFluid(svg, box, surf) {
    var X0 = 70, X1 = 830, Y0 = 205, Y1 = 490, GX = 48, GY = 18;
    var CW = (X1 - X0) / GX, CH = (Y1 - Y0) / GY, NC = GX * GY, EPS = 0.14, DECAY = 0.988;
    var u = new Float32Array(NC), v = new Float32Array(NC), u2 = new Float32Array(NC), v2 = new Float32Array(NC);
    var dv = new Float32Array(NC), pr = new Float32Array(NC), pq = new Float32Array(NC), wc = new Float32Array(NC);
    var I = function (i, j) { return j * GX + i; };
    var at = function (f, i, j) { return (i < 0 || j < 0 || i >= GX || j >= GY) ? 0 : f[j * GX + i]; };   /* 槽壁外速度为 0 */
    var samp = function (f, x, y) {                                     /* 双线性取值；x、y 以格为单位 */
      x = LY.clamp(x - 0.5, 0, GX - 1.001); y = LY.clamp(y - 0.5, 0, GY - 1.001);
      var i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * GX + i;
      return (f[k] * (1 - fx) + f[k + 1] * fx) * (1 - fy) + (f[k + GX] * (1 - fx) + f[k + GX + 1] * fx) * fy;
    };
    var splat = function (x, y, dx, dy, rad) {                          /* 往水里加一股力（单位：svg 像素 / 帧） */
      var cx = (x - X0) / CW, cy = (y - Y0) / CH, r2 = rad * rad;
      for (var j = Math.max(0, Math.floor(cy - rad * 2)); j < Math.min(GY, Math.ceil(cy + rad * 2)); j++)
        for (var i = Math.max(0, Math.floor(cx - rad * 2)); i < Math.min(GX, Math.ceil(cx + rad * 2)); i++) {
          var ddx = i + 0.5 - cx, ddy = j + 0.5 - cy, w = Math.exp(-(ddx * ddx + ddy * ddy) / r2), k = I(i, j);
          u[k] += dx * w; v[k] += dy * w;
        }
    };
    var stepField = function (f) {
      var i, j, k, n;
      for (j = 0; j < GY; j++) for (i = 0; i < GX; i++) {               /* 1 平流 */
        k = I(i, j);
        u2[k] = samp(u, i + 0.5 - u[k] / CW * f, j + 0.5 - v[k] / CH * f);
        v2[k] = samp(v, i + 0.5 - u[k] / CW * f, j + 0.5 - v[k] / CH * f);
      }
      for (j = 0; j < GY; j++) for (i = 0; i < GX; i++)                 /* 2 涡量增强：让小旋涡多转一会儿 */
        wc[I(i, j)] = (at(v2, i + 1, j) - at(v2, i - 1, j) - at(u2, i, j + 1) + at(u2, i, j - 1)) * 0.5;
      for (j = 1; j < GY - 1; j++) for (i = 1; i < GX - 1; i++) {
        k = I(i, j);
        var gx = (Math.abs(wc[k + 1]) - Math.abs(wc[k - 1])) * 0.5, gy = (Math.abs(wc[k + GX]) - Math.abs(wc[k - GX])) * 0.5;
        var gl = Math.sqrt(gx * gx + gy * gy) + 1e-5;
        u2[k] += EPS * (gy / gl) * wc[k] * f; v2[k] -= EPS * (gx / gl) * wc[k] * f;
      }
      for (j = 0; j < GY; j++) for (i = 0; i < GX; i++)                 /* 3 压力投影：水不可压缩 */
        dv[I(i, j)] = -0.5 * (at(u2, i + 1, j) - at(u2, i - 1, j) + at(v2, i, j + 1) - at(v2, i, j - 1));
      for (n = 0; n < 28; n++) {                                         /* 上一帧的压力当初值，收敛得快 */
        for (j = 0; j < GY; j++) for (i = 0; i < GX; i++) {
          k = I(i, j);
          var pc = pr[k];
          pq[k] = (dv[k] + (i > 0 ? pr[k - 1] : pc) + (i < GX - 1 ? pr[k + 1] : pc) + (j > 0 ? pr[k - GX] : pc) + (j < GY - 1 ? pr[k + GX] : pc)) * 0.25;
        }
        var t = pr; pr = pq; pq = t;
      }
      var dk = Math.pow(DECAY, f);
      for (j = 0; j < GY; j++) for (i = 0; i < GX; i++) {
        k = I(i, j);
        var pc2 = pr[k];
        var px = ((i < GX - 1 ? pr[k + 1] : pc2) - (i > 0 ? pr[k - 1] : pc2)) * 0.5;
        var py = ((j < GY - 1 ? pr[k + GX] : pc2) - (j > 0 ? pr[k - GX] : pc2)) * 0.5;
        u[k] = (u2[k] - px) * dk; v[k] = (v2[k] - py) * dk;
        if (i === 0 || i === GX - 1) u[k] *= 0.5;
        if (j === GY - 1) v[k] *= 0.5;
      }
    };

    /* —— 纤维 —— */
    var rr = GEN.rng(17), P = [], NP = 240, k;
    var spawn = function (p, anywhere) {
      p.x = X0 + 14 + rr() * (X1 - X0 - 28);
      p.y = Y0 + 14 + rr() * (Y1 - Y0 - 30);
      p.vx = p.vy = 0; p.st = 0; p.al = anywhere ? 1 : 0;
    };
    for (k = 0; k < NP; k++) {
      var p0 = { z: Math.pow(rr(), 0.8), a: rr() * Math.PI, len: 8 + rr() * 16, c: (rr() - 0.5) * 0.9, w: rr() * 1000 };
      spawn(p0, true); P.push(p0);
    }
    P.sort(function (a, b) { return a.z - b.z; });
    var LAYER = [                                                         /* 远 / 中 / 近 */
      { s: 'rgba(170,146,122,.24)', w: 0.8 },
      { s: 'rgba(150,118,90,.4)',   w: 1.1 },
      { s: 'rgba(128,92,62,.6)',    w: 1.5 }
    ];

    /* —— 纸帘 —— */
    var moulds = {};
    var mould = function (id, x, y, rot, under, cap) {
      var m = moulds[id] || (moulds[id] = { px: x, py: y });
      m.x = x; m.y = y; m.rot = rot; m.under = under; m.cap = cap; m.seen = performance.now();
    };
    var stir = function (x, y, dx, dy) {
      if (x < X0 || x > X1 || y > Y1 || y < surf(x)) return;
      splat(x, y, LY.clamp(dx, -24, 24) * 0.3, LY.clamp(dy, -24, 24) * 0.3, 1.6);
    };

    /* —— canvas —— */
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), dpr = 1, sc = 1, ox = 0, oy = 0;
    cv.className = 'lao-fluid'; cv.setAttribute('aria-hidden', 'true');
    box.insertBefore(cv, box.firstChild);
    var fit = function () {
      var b = box.getBoundingClientRect(), s = svg.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(b.width * dpr); cv.height = Math.round(b.height * dpr);
      sc = s.width / 900; ox = s.left - b.left; oy = s.top - b.top;
    };
    fit();
    new ResizeObserver(fit).observe(box);

    var T = 0, live = false;
    var tick = function (time, dtMs) {
      var f = Math.min((dtMs || 16.7) / 16.7, 2.5), now = performance.now(), i;
      T += dtMs || 16.7;

      /* 纸帘推水 / 捞纤维 */
      for (var id in moulds) {
        var m = moulds[id];
        var mvx = (m.x - m.px) / f, mvy = (m.y - m.py) / f;
        m.px = m.x; m.py = m.y;
        if (now - m.seen > 160 || !m.under || (mvx === 0 && mvy === 0)) { m.mvx = m.mvy = 0; continue; }
        m.mvx = mvx; m.mvy = mvy;
        var c = Math.cos(m.rot), s = Math.sin(m.rot);
        for (var t = -100; t <= 100; t += 20) {
          var wx = m.x + c * t, wy = m.y + s * t;
          if (wy > surf(wx) && wy < Y1 && wx > X0 && wx < X1) splat(wx, wy, mvx * 0.35, mvy * 0.35, 1.2);
        }
        var speed = Math.sqrt(mvx * mvx + mvy * mvy) * 60;              /* svg 像素 / 秒 */
        var pCap = LY.clamp(1.3 - speed / 1000, 0.1, 1) * 0.45;
        for (i = 0; i < NP; i++) {
          var q = P[i];
          if (q.st) continue;
          var rx = q.x - m.x, ry = q.y - m.y, al = rx * c + ry * s, ac = -rx * s + ry * c;
          if (Math.abs(al) > 108 || Math.abs(ac) > 12) continue;
          if (m.cap && mvy < -0.4 && ac < 0 && rr() < pCap * f) { q.st = 1; q.mid = id; q.along = al; continue; }
          var push = ac < 0 ? -12 : 12;                                   /* 被帘子推开，并带着走一段 */
          q.x = m.x + c * al - s * push; q.y = m.y + s * al + c * push;
          q.vx += mvx * 0.4; q.vy += mvy * 0.4;
        }
      }

      stepField(f);

      /* 纤维随水走 */
      for (i = 0; i < NP; i++) {
        var p = P[i];
        if (p.st === 1) {                                                 /* 落在帘上：跟着帘子走，慢慢并进帘上的浆层 */
          var mm = moulds[p.mid], cc = Math.cos(mm.rot), ss = Math.sin(mm.rot);
          p.x = mm.x + cc * p.along + ss * 11; p.y = mm.y + ss * p.along - cc * 11; p.a = mm.rot;
          p.al -= 0.03 * f;
          if (p.al <= 0) { p.st = 2; p.al = 0; p.back = now + 1600 + rr() * 2800; }
          continue;
        }
        if (p.st === 2) { if (now > p.back) spawn(p); continue; }        /* 过一会儿，槽里又"加了浆" */
        if (p.al < 1) p.al = Math.min(1, p.al + 0.015 * f);
        var gx = (p.x - X0) / CW, gy = (p.y - Y0) / CH, fu = samp(u, gx, gy), fv = samp(v, gx, gy);
        var dk = 0.5 + 0.5 * p.z;
        /* 槽里一直有一股很慢的暗流（无散度的正弦流），纤维不会全沉到一处；再加一点各自的晃动 */
        var nx = 0.13 * Math.sin(p.y * 0.019 + T * 0.00031) + Math.sin(T * 0.0004 + p.w) * 0.03;
        var ny = 0.09 * Math.cos(p.x * 0.013 - T * 0.00024) + Math.cos(T * 0.0003 + p.w * 1.7) * 0.025;
        /* 靠近槽壁、槽底时被轻轻推回来 */
        if (p.x < X0 + 34) nx += (X0 + 34 - p.x) * 0.012; else if (p.x > X1 - 34) nx -= (p.x - X1 + 34) * 0.012;
        if (p.y > Y1 - 30) ny -= (p.y - Y1 + 30) * 0.012;
        p.vx += (fu * dk + nx - p.vx) * 0.16 * f; p.vy += (fv * dk + ny - p.vy) * 0.16 * f;
        p.x += p.vx * f; p.y += p.vy * f;
        var sp = Math.sqrt(fu * fu + fv * fv);
        if (sp > 0.12) {                                                  /* 纤维顺水流方向转（纤维两头一样，按 180° 取最近） */
          var da = Math.atan2(fv, fu) - p.a;
          da = ((da + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
          p.a += da * Math.min(0.1, sp * 0.025) * f;
        }
        var top = surf(p.x) + 6;
        if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy) * 0.3; }
        if (p.y > Y1 - 8) { p.y = Y1 - 8; p.vy = -Math.abs(p.vy) * 0.3; }
        if (p.x < X0 + 6) { p.x = X0 + 6; p.vx = Math.abs(p.vx) * 0.3; }
        if (p.x > X1 - 6) { p.x = X1 - 6; p.vx = -Math.abs(p.vx) * 0.3; }
      }

      /* 画 */
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      ctx.save(); ctx.beginPath();
      ctx.moveTo(X0, surf(X0));
      for (var sx = X0 + 16; sx < X1; sx += 16) ctx.lineTo(sx, surf(sx));
      ctx.lineTo(X1, surf(X1)); ctx.lineTo(X1, Y1 - 20); ctx.quadraticCurveTo(X1, Y1, X1 - 20, Y1);
      ctx.lineTo(X0 + 20, Y1); ctx.quadraticCurveTo(X0, Y1, X0, Y1 - 20); ctx.closePath(); ctx.clip();
      ctx.lineCap = 'round';
      var draw = function (p) {
        var L = p.len * (0.6 + 0.6 * p.z), h = L / 2, ca = Math.cos(p.a), sa = Math.sin(p.a);
        ctx.moveTo(p.x - ca * h, p.y - sa * h);
        ctx.quadraticCurveTo(p.x - sa * p.c * L, p.y + ca * p.c * L, p.x + ca * h, p.y + sa * h);
      };
      for (var li = 0; li < 3; li++) {
        ctx.strokeStyle = LAYER[li].s; ctx.lineWidth = LAYER[li].w;
        ctx.globalAlpha = 1; ctx.beginPath();
        var fading = [];
        for (i = 0; i < NP; i++) {
          var r = P[i], lay = r.z < 0.34 ? 0 : (r.z < 0.67 ? 1 : 2);
          if (lay !== li || r.st === 2) continue;
          if (r.al >= 1 && r.st === 0) draw(r); else fading.push(r);
        }
        ctx.stroke();
        for (i = 0; i < fading.length; i++) { ctx.globalAlpha = fading[i].al; ctx.beginPath(); draw(fading[i]); ctx.stroke(); }
      }
      ctx.restore();
    };
    var active = function (on) {
      if (on === live) return;
      live = on;
      if (on) { fit(); gsap.ticker.add(tick); } else gsap.ticker.remove(tick);
    };
    return { mould: mould, stir: stir, active: active };
  }

  function initLao() {
    var D = SITE.lao, PH = D.phases, sec = $('#s4'), svg = $('.lao-svg', sec);
    $('.vat', svg).innerHTML = ART.vat;
    var mould = $('.lao-mould', svg), ghost = $('.lao-ghost', svg);
    mould.innerHTML = ART['mould-side']; ghost.innerHTML = ART['mould-side'];
    var pulpPath = LY.part(mould, 'pulp'), drips = $$('circle', LY.part(mould, 'drip')), grip = LY.part(mould, 'grip');
    gsap.set(drips, { opacity: 0 });

    /* —— U 形轨道：三段三次贝塞尔，对应 先慢 / 再快 / 后缓 —— */
    var SEG = [
      [[190, 96], [200, 250], [262, 300], [380, 302]],
      [[380, 302], [440, 302], [466, 176], [505, 150]],
      [[505, 150], [565, 118], [650, 96], [724, 108]]
    ];
    var bez = function (s, t) {
      var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]];
    };
    var pointAt = function (u) {
      for (var k = 0; k < 3; k++) {
        var a = PH[k].u[0], b = PH[k].u[1];
        if (u <= b || k === 2) return bez(SEG[k], LY.clamp((u - a) / (b - a), 0, 1));
      }
    };
    var rotAt = function (u) {
      if (u < PH[0].u[1]) return -10 + 10 * (u / PH[0].u[1]);
      if (u < PH[1].u[1]) return 0;
      return 22 * (u - PH[2].u[0]) / (1 - PH[2].u[0]);
    };
    $('.lao-track', svg).setAttribute('d', 'M190 96 C200 250 262 300 380 302 C440 302 466 176 505 150 C565 118 650 96 724 108');
    var N = 300, samples = [];
    for (var i = 0; i <= N; i++) { var p0 = pointAt(i / N); samples.push({ u: i / N, x: p0[0], y: p0[1] }); }
    var place = function (g, u) {
      var p = pointAt(u);
      g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + rotAt(u).toFixed(2) + ')');
      return p;
    };

    /* —— 水面（G04）：弹簧阻尼 —— */
    var water = $('.vat-water', svg), WN = 48, WX0 = 70, WX1 = 830, WY = 205;
    var off = new Float32Array(WN), vel = new Float32Array(WN), running = false;
    var wpath = function () {
      var d = '';
      for (var k = 0; k < WN; k++) d += (k ? ' L' : 'M') + (WX0 + (WX1 - WX0) * k / (WN - 1)).toFixed(1) + ' ' + (WY + off[k]).toFixed(2);
      water.setAttribute('d', d);
    };
    var wtick = function () {
      var k, e = 0;
      for (k = 0; k < WN; k++) { vel[k] += -0.05 * off[k] - 0.06 * vel[k]; off[k] += vel[k]; }
      for (var pass = 0; pass < 2; pass++) for (k = 0; k < WN; k++) {
        if (k > 0) vel[k - 1] += 0.12 * (off[k] - off[k - 1]);
        if (k < WN - 1) vel[k + 1] += 0.12 * (off[k] - off[k + 1]);
      }
      for (k = 0; k < WN; k++) e += Math.abs(off[k]) + Math.abs(vel[k]);
      wpath();
      if (e < 0.05) { off.fill(0); vel.fill(0); wpath(); gsap.ticker.remove(wtick); running = false; }
    };
    var ripples = $('.vat-ripples', svg);
    var ripple = function (x) {
      var el = document.createElementNS(NS, 'ellipse');
      el.setAttribute('class', 'ripple-ring'); el.setAttribute('cx', x); el.setAttribute('cy', WY);
      el.setAttribute('rx', 4); el.setAttribute('ry', 1);   // 先给初值，避免 GSAP 读到空属性报错
      ripples.appendChild(el);
      gsap.fromTo(el, { attr: { rx: 4, ry: 1 }, opacity: 1 }, { attr: { rx: 70, ry: 9 }, opacity: 0, duration: 0.9, ease: 'fu', onComplete: function () { el.remove(); } });
    };
    var disturb = function (x, amt) {
      if (LY.reduced) return;
      var c = Math.round((x - WX0) / (WX1 - WX0) * (WN - 1));
      for (var k = -2; k <= 2; k++) { var j = c + k; if (j >= 0 && j < WN) vel[j] += amt * (1 - Math.abs(k) * 0.3); }
      if (!running) { running = true; gsap.ticker.add(wtick); }
      ripple(x);
    };
    var nudge = function (x, amt) {                    /* 指针掠过水面：只起伏，不画水圈 */
      var c = Math.round((x - WX0) / (WX1 - WX0) * (WN - 1));
      for (var k = -1; k <= 1; k++) { var j = c + k; if (j >= 0 && j < WN) vel[j] += amt * (1 - Math.abs(k) * 0.4); }
      if (!running) { running = true; gsap.ticker.add(wtick); }
    };
    var surfY = function (x) {
      var t = LY.clamp((x - WX0) / (WX1 - WX0), 0, 1) * (WN - 1), k = Math.min(WN - 2, t | 0), f = t - k;
      return WY + off[k] * (1 - f) + off[k + 1] * f;
    };
    wpath();

    /* —— 槽里的水和纤维：鼠标 / 触控板时用 canvas 流体；其余情况用下面的 SVG 纤维 —— */
    var fluid = (!LY.reduced && LY.mq.fine.matches && window.ResizeObserver) ? makePulpFluid(svg, $('.lao-canvas', sec), surfY) : null;
    if (fluid) ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (s) { fluid.active(s.isActive); } });

    /* —— 浆里的纤维粒子（G03） —— */
    var pulpG = $('.vat-pulp', svg), rr = GEN.rng(5), pf = [];
    for (i = 0; i < (fluid ? 0 : LY.isPhone() ? 18 : 34); i++) {
      var fp = document.createElementNS(NS, 'path');
      fp.setAttribute('class', 'pulp-fiber');
      fp.setAttribute('d', GEN.fiber(rr, 90 + rr() * 720, 228 + rr() * 240, 10 + rr() * 18, rr() * Math.PI, 0.4));
      pulpG.appendChild(fp); pf.push(fp);
    }
    if (!LY.reduced && !fluid) {
      var drift = gsap.timeline({ paused: true, repeat: -1, yoyo: true });
      pf.forEach(function (p) {
        drift.to(p, { x: (rr() - 0.5) * 30, y: (rr() - 0.5) * 16, rotation: (rr() - 0.5) * 40, transformOrigin: '50% 50%', duration: 3 + rr() * 3, ease: 'sine.inOut' }, 0);
      });
      ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (s) { s.isActive ? drift.play() : drift.pause(); } });
    }

    /* —— 节奏仪表（G06）—— */
    var meter = $('.lao-meter', sec), MW = 900, MH = 80;
    var sp = function (v) {
      var lo = Math.log(0.05), hi = Math.log(4);
      return MH - 6 - LY.clamp((Math.log(Math.max(v, 1e-4)) - lo) / (hi - lo), 0, 1) * (MH - 12);
    };
    var mh = '';
    PH.forEach(function (ph, k) {
      var x0 = ph.u[0] * MW, w = (ph.u[1] - ph.u[0]) * MW, du = ph.u[1] - ph.u[0];
      var yHi = sp(du / ph.ideal[0]), yLo = sp(du / ph.ideal[1]);
      mh += '<rect class="zone' + (k % 2 ? ' alt' : '') + '" x="' + x0 + '" y="0" width="' + w + '" height="' + MH + '"/>' +
        '<rect class="band" x="' + x0 + '" y="' + yHi.toFixed(1) + '" width="' + w + '" height="' + (yLo - yHi).toFixed(1) + '"/>' +
        (k ? '<line class="sep" x1="' + x0 + '" x2="' + x0 + '" y1="0" y2="' + MH + '"/>' : '');
    });
    meter.setAttribute('viewBox', '0 0 ' + MW + ' ' + MH);
    meter.innerHTML = mh + '<polyline class="trace" points=""/>';
    var trace = $('.trace', meter), pts = [];
    $('.lao-meter-labels', sec).innerHTML = PH.map(function (ph) { return '<span style="width:' + ((ph.u[1] - ph.u[0]) * 100) + '%">' + ph.name + '</span>'; }).join('');
    var addTrace = function (u, v) { pts.push((u * MW).toFixed(1) + ',' + sp(v).toFixed(1)); trace.setAttribute('points', pts.join(' ')); };

    /* —— 三段说明胶囊 —— */
    $('.phase-chips', sec).innerHTML = PH.map(function (ph, k) { return '<li class="phase" data-p="' + k + '"><strong>' + ph.name + '</strong><span>' + ph.tip + '</span></li>'; }).join('');
    var chips = $$('.phase', sec);
    var setPhase = function (k) { chips.forEach(function (c, j) { c.classList.toggle('is-on', j === k); }); };

    /* —— 舞台上的提示文字（HTML 叠层，不在 SVG 里放中文） —— */
    var labelsBox = $('.lao-labels', sec);
    var label = function (text, x, y) {
      var el = document.createElement('span');
      el.className = 'lao-label'; el.textContent = text;
      el.style.left = (x / 900 * 100) + '%'; el.style.top = (y / 520 * 100) + '%';
      labelsBox.appendChild(el);
      if (LY.reduced) el.style.opacity = 1; else gsap.to(el, { opacity: 1, duration: 0.5, ease: 'fu' });
    };
    var clearLabels = function () { labelsBox.innerHTML = ''; };

    /* —— 结果纸张（G05） —— */
    var verdict = $('.lao-verdict', sec), again = $('.lao-again', sec), endLine = $('.lao-end', sec), sheetSvg = $('.lao-sheet', sec), seed = 100;
    var emptySheet = function () { sheetSvg.innerHTML = '<path class="empty" d="' + GEN.deckle(20, 16, 260, 188, { amp: 3, seed: 99 }) + '"/>'; };
    var renderSheet = function (res, sd) {
      var r = GEN.rng(sd), deck = GEN.deckle(20, 16, 260, 188, { amp: 3.5, seed: sd }), holes = '', fib = '', k;
      var nh = Math.round(res.holes * 12);
      for (k = 0; k < nh; k++) holes += '<circle cx="' + (40 + r() * 220).toFixed(1) + '" cy="' + (34 + r() * 150).toFixed(1) + '" r="' + (3 + r() * 9 * res.holes).toFixed(1) + '" fill="#000"/>';
      for (k = 0; k < 16; k++) fib += '<path d="' + GEN.fiber(r, 30 + r() * 200, 30 + r() * 160, 20 + r() * 40, r() * Math.PI, 0.3) + '"/>';
      var id = 'ls' + sd;
      sheetSvg.innerHTML =
        '<defs><filter id="' + id + 'f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + (0.025 + res.thick * 0.03).toFixed(3) + '" numOctaves="3" seed="' + sd + '"/>' +
        '<feColorMatrix type="matrix" values="0 0 0 0 .35  0 0 0 0 .32  0 0 0 0 .28  0 0 0 ' + (1.8 + res.thick * 1.2).toFixed(2) + ' -.7"/></filter>' +
        '<mask id="' + id + 'm"><path d="' + deck + '" fill="#fff"/>' + holes + '</mask></defs>' +
        '<g mask="url(#' + id + 'm)"><path class="f-sheet" d="' + deck + '"/>' +
        '<rect width="300" height="220" filter="url(#' + id + 'f)" opacity="' + (0.08 + res.thick * 0.5).toFixed(2) + '"/>' +
        '<g class="ln ln-1 c-bark op-30">' + fib + '</g></g>' +
        '<path class="ln ln-1" style="color:var(--wet)" d="' + deck + '"/>';
    };
    emptySheet();

    var evaluate = function (d) {
      var p1 = PH[0].ideal, p2 = PH[1].ideal, p3 = PH[2].ideal;
      var fast = LY.clamp((p1[0] - d[0]) / p1[0], 0, 1) + LY.clamp((p3[0] - d[2]) / p3[0], 0, 1) * 0.5;
      var slow = LY.clamp((d[1] - p2[1]) / p2[1], 0, 1) + LY.clamp((d[0] - p1[1]) / p1[1], 0, 1) * 0.6 + LY.clamp((d[2] - p3[1]) / p3[1], 0, 1) * 0.3;
      var kind = (fast < 0.12 && slow < 0.12) ? 'even' : (fast >= slow ? 'fast' : 'slow');
      return { kind: kind, holes: LY.clamp(fast, 0, 1), thick: LY.clamp(slow, 0, 1) };
    };

    /* —— 运行状态 —— */
    var st = { u: 0, v: null, dragging: false, busy: false, phase: 0, phStart: 0, tPh: [0, 0, 0], lastT: 0, lastU: 0, inWater: false, gIn: false, pulpH: 0 };
    var idx = 0;
    var setPulp = function (h) { st.pulpH = h; pulpPath.setAttribute('d', 'M-100 -9 H100 V' + (-9 - h).toFixed(1) + ' H-100 Z'); };
    var dripsFall = function () { if (!LY.reduced) gsap.fromTo(drips, { y: -4, opacity: 1 }, { y: 40, opacity: 0, duration: 0.7, ease: 'di', stagger: 0.07 }); };
    var resetRun = function () {
      idx = 0; pts = []; trace.setAttribute('points', '');
      st.u = st.lastU = 0; st.v = null; st.phase = 0; st.tPh = [0, 0, 0]; st.inWater = false;
      setPulp(0); setPhase(0); clearLabels(); gsap.set(drips, { opacity: 0, y: 0 });
      st.phStart = st.lastT = performance.now();
    };
    var update = function (u, now) {
      var p = place(mould, u);
      if (fluid) fluid.mould('main', p[0], p[1], rotAt(u) * Math.PI / 180, p[1] + 9 > WY, true);
      var dt = Math.max(1e-3, (now - st.lastT) / 1000), v = Math.max(0, (u - st.lastU) / dt);
      st.v = st.v == null ? v : st.v * 0.7 + v * 0.3;
      addTrace(u, st.v);
      var k = u < PH[0].u[1] ? 0 : (u < PH[1].u[1] ? 1 : 2);
      if (k !== st.phase) { st.tPh[st.phase] = (now - st.phStart) / 1000; st.phStart = now; st.phase = k; setPhase(k); if (k === 2) dripsFall(); }
      var under = p[1] + 9 > WY;
      if (under !== st.inWater) { st.inWater = under; disturb(p[0], under ? 5 : -4); }
      if (under) setPulp(Math.min(12, st.pulpH + dt * 5));
      st.lastT = now; st.lastU = u; st.u = u;
    };
    var backToStart = function () {
      st.busy = true;
      var o = { u: st.u };
      gsap.to(o, { u: 0, duration: LY.reduced ? 0 : 0.6, ease: 'fu', onUpdate: function () {
        var p = place(mould, o.u);
        if (fluid) fluid.mould('main', p[0], p[1], rotAt(o.u) * Math.PI / 180, p[1] + 9 > WY, false);
      }, onComplete: function () {
        st.busy = false; idx = 0; st.u = st.lastU = 0; place(mould, 0); setPulp(0); setPhase(-1);
      } });
    };
    var finish = function (d) {
      var res = evaluate(d);
      setPhase(-1);
      renderSheet(res, ++seed);
      if (!LY.reduced) gsap.fromTo(sheetSvg, { rotationX: -100, opacity: 0, transformOrigin: '50% 0%' }, { rotationX: 0, opacity: 1, duration: 1, ease: 'lao' });
      verdict.textContent = D.results[res.kind];
      again.hidden = false; endLine.hidden = false;
      LY.session.set('ly-lao', res.kind);
      gsap.delayedCall(LY.reduced ? 0 : 1.2, backToStart);
      LY.refresh();
    };

    /* —— 自动沿轨道运行（示范 A5 / 按钮模式） —— */
    var demo = null;
    var runPath = function (durs, opt) {
      var o = { u: 0 }, tl = gsap.timeline({ onComplete: opt.onComplete });
      if (!opt.ghost) tl.call(resetRun);
      PH.forEach(function (ph, k) {
        tl.call(function () {
          if (opt.labels) { var c = pointAt(mid(ph.u)); label(ph.name, c[0], c[1] - 26); }
          if (opt.ghost) setPhase(k);
        });
        tl.to(o, { u: ph.u[1], duration: durs[k], ease: 'none', onUpdate: function () {
          if (opt.ghost) {
            var p = place(ghost, o.u), under = p[1] + 9 > WY;
            if (fluid) fluid.mould('ghost', p[0], p[1], rotAt(o.u) * Math.PI / 180, under, false);
            if (under !== st.gIn) { st.gIn = under; disturb(p[0], under ? 4 : -3); }
          } else update(o.u, performance.now());
        } });
      });
      return tl;
    };
    var killDemo = function () {
      if (!demo) return;
      demo.kill(); demo = null; gsap.set(ghost, { opacity: 0 }); clearLabels(); setPhase(-1);
    };
    var idealD = PH.map(function (ph) { return mid(ph.ideal); });
    gsap.set(ghost, { opacity: 0 }); place(ghost, 0); place(mould, 0); setPhase(-1);
    if (!LY.reduced) {
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', once: true, onEnter: function () {
        gsap.set(ghost, { opacity: 1 }); clearLabels();
        demo = runPath(idealD, { ghost: true, labels: true, onComplete: function () {
          gsap.to(ghost, { opacity: 0, duration: 0.4 }); setPhase(-1);
          var s0 = pointAt(0); clearLabels(); label('轮到你了', s0[0], s0[1] - 34); demo = null;
        } });
      } });
    }

    /* —— 拖拽 —— */
    var toSvg = function (e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };
    var nearest = function (x, y) {
      var best = idx, bd = Infinity;
      for (var k = Math.max(0, idx - 6); k <= Math.min(N, idx + 40); k++) {
        var s = samples[k], d = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y);
        if (d < bd) { bd = d; best = k; }
      }
      return best;
    };
    var endDrag = function (complete) {
      if (!st.dragging) return;
      st.dragging = false; document.body.classList.remove('is-dragging'); LY.startScroll();
      if (complete || st.u > 0.985) { st.tPh[2] = (performance.now() - st.phStart) / 1000; finish(st.tPh.slice()); }
      else { verdict.textContent = '没捞完——要从入水一直提到出水。纸帘回到起点，再来一次。'; backToStart(); }
    };
    grip.addEventListener('pointerdown', function (e) {
      if (st.busy || e.button > 0) return;
      e.preventDefault(); killDemo();
      try { grip.setPointerCapture(e.pointerId); } catch (err) {}
      st.dragging = true; LY.stopScroll(); document.body.classList.add('is-dragging');
      resetRun(); verdict.textContent = '';
    });
    grip.addEventListener('pointermove', function (e) {
      if (!st.dragging) return;
      var p = toSvg(e), ni = nearest(p.x, p.y);
      if (ni < idx) ni = Math.max(ni, idx - 2);
      idx = ni; update(samples[idx].u, performance.now());
      if (idx >= N - 3) endDrag(true);
    });
    grip.addEventListener('pointerup', function () { endDrag(false); });
    grip.addEventListener('pointercancel', function () { endDrag(false); });

    /* —— 指针在槽上划过：搅水；掠过水面：水面起伏，穿过水面时起一圈水纹 —— */
    if (fluid) {
      var hp = null, lastRing = 0;
      svg.addEventListener('pointermove', function (e) {
        if (st.dragging) { hp = null; return; }
        var q = toSvg(e), now = performance.now();
        if (hp && q.x > WX0 && q.x < WX1) {
          var dx = q.x - hp.x, dy = q.y - hp.y, near = Math.abs(q.y - WY);
          fluid.stir(q.x, q.y, dx, dy);
          if (near < 40) nudge(q.x, LY.clamp(dy * 0.14 + Math.abs(dx) * 0.02, -1.8, 1.8) * (1 - near / 40));
          if ((hp.y - WY) * (q.y - WY) < 0 && now - lastRing > 260) { lastRing = now; disturb(q.x, dy > 0 ? 3 : -2.5); }
        }
        hp = { x: q.x, y: q.y };
      });
      svg.addEventListener('pointerleave', function () { hp = null; });
    }

    /* —— 按钮 / 键盘替代 —— */
    var form = $('#lao-alt'), toggle = $('.lao-alt-toggle', sec), names = { slow: '慢', ok: '合适', fast: '快' };
    form.innerHTML = PH.map(function (ph, k) {
      return '<fieldset><legend>' + ph.name + ' · ' + ph.tip + '</legend>' + ['slow', 'ok', 'fast'].map(function (v) {
        return '<label><input type="radio" name="ph' + k + '" value="' + v + '"' + (v === 'ok' ? ' checked' : '') + '> ' + names[v] + '</label>';
      }).join('') + '</fieldset>';
    }).join('') + '<div><button type="submit" class="btn">捞！</button></div>';
    var openAlt = function (open) { toggle.setAttribute('aria-expanded', String(open)); form.hidden = !open; LY.refresh(); };
    toggle.addEventListener('click', function () { openAlt(form.hidden); });
    if (LY.reduced) openAlt(true);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (st.busy || st.dragging) return;
      killDemo();
      var durs = PH.map(function (ph, k) { return mid(ph.ideal) * D.tempo[form.querySelector('input[name="ph' + k + '"]:checked').value]; });
      verdict.textContent = '';
      if (LY.reduced) { finish(durs); return; }
      st.busy = true;
      runPath(durs, { ghost: false, labels: false, onComplete: function () { st.busy = false; finish(durs); } });
    });
    again.addEventListener('click', function () {
      emptySheet(); verdict.textContent = '按住纸帘，再捞一张。'; again.hidden = true;
    });
  }

  /* ======================= 5 · 对比滑块 ======================= */
  function initCmp() {
    var sec = $('#s5'), cmp = $('.cmp', sec), handle = $('.cmp-handle', sec);
    $$('[data-art]', sec).forEach(function (s) { s.innerHTML = ART[s.dataset.art]; });
    var needles = $$('[data-part="needle"]', sec), exps = $$('.cmp-master .cmp-list img', sec);
    if (LY.isPhone() || LY.reduced) { cmp.classList.add('is-stacked'); handle.hidden = true; }
    if (!LY.reduced) {
      gsap.set(needles, { svgOrigin: '80 104', rotation: -60 });
      var spin = gsap.timeline({ paused: true, repeat: -1, yoyo: true });
      spin.to(needles, { rotation: 60, duration: 2.4, ease: 'steps(6)', stagger: 0.3 });
      ScrollTrigger.create({ trigger: cmp, start: 'top bottom', end: 'bottom top', onToggle: function (s) { s.isActive ? spin.play() : spin.pause(); } });
      gsap.from(exps, { opacity: 0, y: 12, duration: 0.8, ease: 'fu', stagger: 0.1, scrollTrigger: { trigger: cmp, start: 'top 70%', once: true } });
    }
    if (cmp.classList.contains('is-stacked')) return;

    var pos = 50, drag = false;
    var set = function (p) {
      pos = LY.clamp(p, 0, 100);
      gsap.killTweensOf(cmp);
      cmp.style.setProperty('--pos', pos + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(pos)));
      handle.setAttribute('aria-valuetext', pos > 60 ? '机器参数一侧更多' : (pos < 40 ? '手上经验一侧更多' : '各占一半'));
    };
    var fromEvent = function (e) { var r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    cmp.addEventListener('pointerdown', function (e) { drag = true; try { cmp.setPointerCapture(e.pointerId); } catch (err) {} set(fromEvent(e)); });
    cmp.addEventListener('pointermove', function (e) { if (drag) set(fromEvent(e)); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { cmp.addEventListener(ev, function () { drag = false; }); });
    handle.addEventListener('keydown', function (e) {
      var k = e.key, s = e.shiftKey ? 20 : 5;
      if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); set(pos - s); }
      else if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); set(pos + s); }
      else if (k === 'Home') { e.preventDefault(); set(0); }
      else if (k === 'End') { e.preventDefault(); set(100); }
    });
    ScrollTrigger.create({ trigger: cmp, start: 'top 60%', once: true, onEnter: function () {
      gsap.timeline().to(cmp, { '--pos': '100%', duration: 1.1, ease: 'fu' }).to(cmp, { '--pos': '50%', duration: 0.9, ease: 'fu' });
    } });
  }

  /* ======================= 6 · 它不是宣纸的别名 ======================= */
  /* 分类卡：三张纸各是各的样子——
       龙游皮纸：纸白，长而细的树皮纤维，撕口带纤维须；
       宣纸：更白，"云絮"般的大块浓淡，纤维短而少，毛边柔；
       竹纸：淡黄，短粗纤维 + 零星竹屑，边口较齐。 */
  var SHEETS = {
    lyp: { amp: 5,   step: 8,  n: 42, len: [70, 190], curl: 0.4,  hair: 16, cloud: '.05 .08',   cloudOp: .3,  speck: 0 },
    xz:  { amp: 3,   step: 10, n: 14, len: [16, 50],  curl: 0.3,  hair: 0,  cloud: '.011 .015', cloudOp: .4, speck: 0 },
    zz:  { amp: 2.2, step: 13, n: 80, len: [6, 22],   curl: 0.12, hair: 0,  cloud: '.07 .1',    cloudOp: .28, speck: 28 }
  };
  function sheetSVG(seed, key) {
    var o = SHEETS[key] || SHEETS.lyp, r = GEN.rng(seed), id = 'sp' + seed, fib = '', hair = '', speck = '', k;
    var sheet = GEN.deckle(6, 6, 288, 388, { amp: o.amp, step: o.step, seed: seed });
    for (k = 0; k < o.n; k++) fib += '<path d="' + GEN.fiber(r, 8 + r() * 284, 8 + r() * 384, o.len[0] + r() * (o.len[1] - o.len[0]), r() * Math.PI, o.curl) + '"/>';
    for (k = 0; k < o.hair; k++) {                      /* 皮纸撕口处的纤维须：从四边往外探 */
      var side = k % 4, t = r(), x = side === 1 ? 294 : side === 3 ? 6 : 10 + t * 280, y = side === 0 ? 6 : side === 2 ? 394 : 10 + t * 380;
      var ang = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][side] + (r() - 0.5) * 0.9;
      hair += '<path d="' + GEN.fiber(r, x, y, 8 + r() * 14, ang, 0.6) + '"/>';
    }
    for (k = 0; k < o.speck; k++) {                     /* 竹纸里没打碎的竹屑 */
      speck += '<ellipse cx="' + (14 + r() * 272).toFixed(1) + '" cy="' + (14 + r() * 372).toFixed(1) + '" rx="' + (0.8 + r() * 1.8).toFixed(1) +
        '" ry="' + (0.4 + r() * 0.7).toFixed(1) + '" transform="rotate(' + (r() * 180).toFixed(0) + ')" transform-origin="center"/>';
    }
    return '<svg class="gcard-paper sp-' + key + '" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><clipPath id="' + id + '"><path d="' + sheet + '"/></clipPath>' +
      '<filter id="' + id + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + o.cloud + '" numOctaves="4" seed="' + seed + '"/>' +
      '<feColorMatrix values="0 0 0 0 .48  0 0 0 0 .38  0 0 0 0 .26  0 0 0 .9 -.3"/></filter></defs>' +
      '<path class="gp-sheet" d="' + sheet + '"/>' +
      '<g clip-path="url(#' + id + ')"><rect width="300" height="400" filter="url(#' + id + 'n)" opacity="' + o.cloudOp + '"/>' +
      '<g class="gp-fibers">' + fib + '</g>' + (speck ? '<g class="sp-speck">' + speck + '</g>' : '') + '</g>' +
      '<path class="gp-edge" d="' + sheet + '"/>' + (hair ? '<g class="gp-hair">' + hair + '</g>' : '') + '</svg>';
  }

  function initSort() {
    var S = SITE.sort, sec = $('#s6'), pool = $('.sort-pool', sec), wrap = $('.sort-cards', sec), msgEl = $('.sort-msg', sec);
    pool.innerHTML = S.chips.map(function (c) {
      return '<button type="button" class="chip-btn is-' + c.kind + '" data-chip="' + c.id + '" data-kind="' + c.kind + '" aria-pressed="false">' + c.label + '</button>';
    }).join('');
    wrap.innerHTML = S.cards.map(function (c) {
      return '<div class="scard flip" data-card="' + c.id + '"><div class="flip-inner">' +
        '<div class="face front">' + sheetSVG(61 + S.cards.indexOf(c) * 2, c.id) + '<button type="button" class="scard-target" aria-label="' + c.name + '：把选中的标签放到这里">' + c.name + '</button>' +
          '<img class="scard-motif" src="assets/img/card-' + c.id + '.webp" alt="" draggable="false">' +
          '<div class="scard-slots"><div class="slot" data-slot="mat"><span class="slot-label">原料</span></div><div class="slot" data-slot="place"><span class="slot-label">产地</span></div></div></div>' +
        '<div class="face back" aria-hidden="true">' + sheetSVG(62 + S.cards.indexOf(c) * 2, c.id) + '<p class="scard-name">' + c.name + '</p><dl>' +
          c.back.map(function (kv) { return '<div><dt>' + kv[0] + '</dt><dd>' + kv[1] + '</dd></div>'; }).join('') + '</dl>' +
          (c.src ? '<p><cite class="src">' + c.src + '</cite></p>' : '') + '</div>' +
        '</div><button type="button" class="btn-text scard-flip" disabled>翻牌看答案</button></div>';
    }).join('');
    var cards = $$('.scard', wrap), chips = $$('.chip-btn', pool), selected = null, flipped = 0, suppressUntil = 0;
    var dataOf = function (card) { return S.cards.filter(function (c) { return c.id === card.dataset.card; })[0]; };

    var flipMove = function (chip, parent, ease) {
      var a = chip.getBoundingClientRect();
      gsap.killTweensOf(chip); gsap.set(chip, { x: 0, y: 0 });
      parent.appendChild(chip);
      var b = chip.getBoundingClientRect();
      gsap.fromTo(chip, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: LY.reduced ? 0 : 0.7, ease: ease || 'fu' });
    };
    var updateCard = function (card) {
      var full = $('[data-slot="mat"] .chip-btn', card) && $('[data-slot="place"] .chip-btn', card);
      if (!card.classList.contains('is-flipped')) $('.scard-flip', card).disabled = !full;
    };
    var select = function (chip) {
      selected = chip;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      cards.forEach(function (c) { c.classList.toggle('is-target', !!chip && !c.classList.contains('is-flipped')); });
    };
    var toPool = function (chip, ease) {
      var prev = chip.closest('.scard');
      chip.classList.remove('is-right');
      flipMove(chip, pool, ease);
      if (prev) updateCard(prev);
    };
    var place = function (chip, card) {
      var slot = $('[data-slot="' + chip.dataset.kind + '"]', card), old = $('.chip-btn', slot), prev = chip.closest('.scard');
      if (old && old !== chip) toPool(old);
      flipMove(chip, slot);
      select(null);
      if (prev && prev !== card) updateCard(prev);
      updateCard(card);
      msgEl.textContent = '';
    };
    var cardAt = function (x, y) {
      for (var k = 0; k < cards.length; k++) {
        var r = $('.front', cards[k]).getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return cards[k];
      }
      return null;
    };

    chips.forEach(function (chip) {
      var sx = 0, sy = 0, dragging = false, pid = null, host = null;
      chip.addEventListener('click', function () {
        if (performance.now() < suppressUntil) return;
        if (chip.closest('.scard')) { if (!chip.closest('.scard.is-flipped')) { toPool(chip); select(null); } return; }
        select(selected === chip ? null : chip);
        if (selected) msgEl.textContent = '已选中“' + chip.textContent + '”，现在点一张纸卡。';
      });
      chip.addEventListener('pointerdown', function (e) {
        if (e.button > 0 || chip.closest('.scard.is-flipped')) return;
        sx = e.clientX; sy = e.clientY; dragging = false; pid = e.pointerId;
        try { chip.setPointerCapture(pid); } catch (err) {}
      });
      chip.addEventListener('pointermove', function (e) {
        if (pid !== e.pointerId) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!dragging && Math.sqrt(dx * dx + dy * dy) > 6) {
          dragging = true; chip.classList.add('is-dragging'); LY.stopScroll(); select(null);
          host = chip.closest('.scard'); if (host) host.style.zIndex = 10;
        }
        if (dragging) {
          gsap.set(chip, { x: dx, y: dy });
          var over = cardAt(e.clientX, e.clientY);
          cards.forEach(function (c) { c.classList.toggle('is-target', c === over && !c.classList.contains('is-flipped')); });
        }
      });
      var up = function (e) {
        if (pid !== e.pointerId) return;
        pid = null;
        if (!dragging) return;
        dragging = false; suppressUntil = performance.now() + 80;
        chip.classList.remove('is-dragging'); LY.startScroll(); if (host) { host.style.zIndex = ''; host = null; }
        cards.forEach(function (c) { c.classList.remove('is-target'); });
        var over = cardAt(e.clientX, e.clientY);
        if (over && !over.classList.contains('is-flipped')) place(chip, over);
        else gsap.to(chip, { x: 0, y: 0, duration: LY.reduced ? 0 : 0.8, ease: 'elastic.out(1,.7)' });
      };
      chip.addEventListener('pointerup', up);
      chip.addEventListener('pointercancel', up);
    });

    var flip = function (card) {
      var c = dataOf(card), inner = $('.flip-inner', card), btn = $('.scard-flip', card), back = $('.back', card);
      if (card.classList.contains('is-flipped')) {
        card.classList.remove('is-flipped');
        gsap.to(inner, { rotationY: 0, duration: LY.reduced ? 0 : 1, ease: 'lao' });
        btn.textContent = '翻牌看答案'; back.setAttribute('aria-hidden', 'true'); updateCard(card);
        return;
      }
      var m = $('[data-slot="mat"] .chip-btn', card), p = $('[data-slot="place"] .chip-btn', card);
      var okM = !!m && m.dataset.chip === c.mat, okP = !!p && p.dataset.chip === c.place;
      card.classList.add('is-flipped'); select(null);
      gsap.to(inner, { rotationY: 180, duration: LY.reduced ? 0 : 1.2, ease: 'lao' });
      back.removeAttribute('aria-hidden');
      btn.textContent = '翻回去'; btn.disabled = false;
      [[m, okM], [p, okP]].forEach(function (x) {
        if (!x[0]) return;
        if (x[1]) x[0].classList.add('is-right');
        else gsap.delayedCall(LY.reduced ? 0 : 1.2, function () { toPool(x[0], 'elastic.out(1,.7)'); });
      });
      msgEl.textContent = (okM && okP) ? c.name + '：两项都放对了。' : c.name + '：有一项不对，标签回到上面了——再看看？';
      if (!card.dataset.seen) { card.dataset.seen = '1'; flipped++; if (flipped === cards.length) msgEl.textContent += ' 三张纸都翻开了。'; }
    };
    cards.forEach(function (card) {
      // 整张卡正面都可点（键盘仍走 .scard-target 按钮）；点到已放好的标签时交给标签自己处理
      $('.front', card).addEventListener('click', function (e) {
        if (card.classList.contains('is-flipped') || e.target.closest('.chip-btn')) return;
        if (selected) place(selected, card); else msgEl.textContent = '先点一个标签，再点纸卡。';
      });
      $('.scard-flip', card).addEventListener('click', function () { flip(card); });
    });

    if (!LY.reduced) {
      gsap.from(cards, { y: 80, rotation: function (i) { return (i - 1) * 5; }, opacity: 0, duration: 0.9, ease: 'lao', stagger: 0.12,
        scrollTrigger: { trigger: wrap, start: 'top 82%', once: true } });
    }
  }

  /* ======================= 7 · 一张纸能做什么（C2） ======================= */
  function initUses() {
    var sec = $('#s7'), box = $('.uses', sec), U = SITE.uses;
    box.innerHTML = U.map(function (u, i) {
      return '<div class="use' + (i === 0 ? ' is-active' : '') + '"><button type="button" class="use-btn" aria-expanded="' + (i === 0) + '" aria-controls="use-b' + i + '">' +
        '<span class="use-no">' + u.no + '</span><span class="use-title">' + u.title + '</span></button>' +
        '<div class="use-body" id="use-b' + i + '"><svg class="use-icon" viewBox="0 0 160 160" aria-hidden="true">' + ART[u.icon] + '</svg>' +
        '<p class="use-line">' + u.line + '</p>' + (u.note ? '<p class="small">' + u.note + '</p>' : '') + '</div></div>';
    }).join('');
    var items = $$('.use', box), cur = 0;
    var drawIcon = function (svg) {
      if (LY.reduced) return;
      gsap.fromTo($$('path[pathLength]:not([data-part="stitch"])', svg), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9, ease: 'fu', stagger: 0.08, delay: 0.35 });
      var patch = LY.part(svg, 'patch');
      if (patch) gsap.fromTo(patch, { x: 0, y: 0 }, { x: -58, y: 16, duration: 1, ease: 'lao', delay: 0.7 });
    };
    var act = function (i) {
      if (i === cur) return;
      cur = i;
      items.forEach(function (it, j) { it.classList.toggle('is-active', j === i); $('.use-btn', it).setAttribute('aria-expanded', String(j === i)); });
      drawIcon($('.use-icon', items[i]));
      if (LY.isPhone()) LY.refresh();
    };
    items.forEach(function (it, i) {
      var b = $('.use-btn', it);
      /* 颜色从指针进来的那一点铺开；键盘 / 点按时从底边中间升起 */
      var from = function (fx, fy) { if (i !== cur) { it.style.setProperty('--fx', fx); it.style.setProperty('--fy', fy); } };
      b.addEventListener('click', function () { from('50%', '100%'); act(i); });
      b.addEventListener('focus', function () { if (!LY.isPhone()) { from('50%', '100%'); act(i); } });
      if (LY.mq.fine.matches) it.addEventListener('pointerenter', function (e) {
        if (LY.isPhone()) return;
        var r = it.getBoundingClientRect();
        from(((e.clientX - r.left) / r.width * 100).toFixed(1) + '%', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        act(i);
      });
    });
  }

  /* ======================= 8 · 今天还有谁在做（时间轴） ======================= */
  function initTime() {
    var sec = $('#s8'), T = SITE.timeline, list = $('.time-nodes', sec), track = $('.time-track', sec), vp = $('.time-viewport', sec), svg = $('.time-line', sec);
    list.innerHTML = T.map(function (t, i) {
      return '<li class="tnode' + (t.knot ? ' is-knot' : '') + '"><span class="tnode-dot" aria-hidden="true"></span>' +
        (t.knot ? '<svg class="tnode-knot" viewBox="0 0 200 120" aria-hidden="true">' + ART.knot + '</svg>' : '') +
        '<p class="tnode-when">' + t.when + '</p><p class="tnode-text">' + t.text.replace(/\n/g, '<br>') + ' <cite class="src">' + t.src + '</cite></p>' +
        (t.more ? '<button type="button" class="btn-text tnode-more" aria-expanded="false" aria-controls="tm' + i + '">展开历史规模</button><p class="small tnode-more-body" id="tm' + i + '" hidden>' + t.more + '</p>' : '') +
        '</li>';
    }).join('');
    $$('.tnode-more', list).forEach(function (b) {
      var p = document.getElementById(b.getAttribute('aria-controls'));
      b.addEventListener('click', function () {
        var open = p.hidden; p.hidden = !open;
        b.setAttribute('aria-expanded', String(open)); b.textContent = open ? '收起' : '展开历史规模';
        LY.refresh();
      });
    });
    var nodes = $$('.tnode', list), knot = $('.tnode-knot', list);

    if (!LY.full()) {          /* 竖排 */
      if (LY.reduced) return;
      nodes.forEach(function (n) { gsap.from(n, { y: 30, opacity: 0, duration: 1, ease: 'lao', scrollTrigger: { trigger: n, start: 'top 85%', once: true } }); });
      if (knot) gsap.from($$('[data-part="in"] path, [data-part="loop"], [data-part="out"]', knot), { drawSVG: '0%', duration: 1, ease: 'fu', stagger: 0.05, scrollTrigger: { trigger: knot, start: 'top 75%', once: true } });
      return;
    }

    var tl = null;
    var build = function () {
      if (tl) { if (tl.scrollTrigger) tl.scrollTrigger.kill(true); tl.kill(); gsap.set(track, { x: 0 }); gsap.set(nodes, { clearProps: 'opacity' }); }
      var tr = track.getBoundingClientRect(), W = track.scrollWidth, vw = vp.clientWidth, dist = Math.max(1, W - vw);
      var dots = nodes.map(function (n) { var d = $('.tnode-dot', n).getBoundingClientRect(); return { x: d.left - tr.left + d.width / 2, y: d.top - tr.top + d.height / 2 }; });
      var y = dots[0].y, fi = T.findIndex(function (t) { return t.fray; }), ki = T.findIndex(function (t) { return t.knot; });
      var kr = knot.getBoundingClientRect();
      var xF = dots[fi].x + 24, xK = kr.left - tr.left, xKe = kr.right - tr.left, xEnd = W - vw * 0.25;
      svg.setAttribute('width', W); svg.setAttribute('height', Math.ceil(y * 2)); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.ceil(y * 2));
      var fr = '', L = xK - xF;
      for (var s = 0; s < 5; s++) {
        var o = s - 2;
        fr += '<path class="tl-f" d="M' + xF.toFixed(1) + ' ' + y.toFixed(1) + ' C' + (xF + L * 0.3).toFixed(1) + ' ' + (y + o * 9 + (s % 2 ? 3 : -3)).toFixed(1) + ' ' +
          (xF + L * 0.7).toFixed(1) + ' ' + (y + o * 12).toFixed(1) + ' ' + xK.toFixed(1) + ' ' + (y + o * 2.8).toFixed(1) + '"/>';
      }
      svg.innerHTML = '<path class="tl-a" d="' + GEN.wave(0, xF, y, 2.5, 3) + '"/><g>' + fr + '</g><path class="tl-c" d="' + GEN.wave(xKe, xEnd, y, 2, 5) + '"/>';
      var pa = $('.tl-a', svg), pf = $$('.tl-f', svg), pc = $('.tl-c', svg);
      var kparts = $$('[data-part="in"] path, [data-part="loop"], [data-part="out"]', knot);
      var prog = function (x) { return LY.clamp((x - vw * 0.62) / dist, 0, 1); };
      tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: $('.time-pin', sec), pin: true, start: 'top top', end: '+=' + Math.round(dist), scrub: 1 } });
      tl.to(track, { x: -dist, duration: 1 }, 0);
      var seg = function (targets, x0, x1) { var p0 = prog(x0), p1 = prog(x1); tl.fromTo(targets, { drawSVG: '0%' }, { drawSVG: '100%', duration: Math.max(0.001, p1 - p0) }, p0); };
      seg(pa, 0, xF); seg(pf, xF, xK); seg(kparts, xK, xKe); seg(pc, xKe, xEnd);
      nodes.forEach(function (n, i) {
        var p = Math.max(0, prog(dots[i].x) - 0.02);
        tl.fromTo(n, { opacity: 0.2 }, { opacity: 1, duration: 0.03 }, p);
        if (!n.classList.contains('is-knot')) tl.fromTo($('.tnode-dot', n), { scale: 0 }, { scale: 1, duration: 0.03, ease: 'back.out(3)' }, p);
      });
    };
    build();
    var lw = innerWidth, t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { if (innerWidth === lw) return; lw = innerWidth; build(); ScrollTrigger.sort(); ScrollTrigger.refresh(); }, 300);
    });
  }

  /* ======================= 9 · 为什么值得被看见 ======================= */
  function initWhy() {
    var sec = $('#s9'), m = $('.mills', sec);
    $('#sym-mill').innerHTML = ART.mill;
    var h = '';
    for (var i = 0; i < 7; i++) h += '<svg class="mill' + (i === 3 ? ' is-last' : '') + '" viewBox="0 0 64 64"><use href="#sym-mill"/></svg>';
    m.innerHTML = h;
    if (LY.reduced) { m.classList.add('is-gone'); return; }
    ScrollTrigger.create({ trigger: m, start: 'top 70%', onEnter: function () { m.classList.add('is-gone'); }, onLeaveBack: function () { m.classList.remove('is-gone'); } });
  }

  /* ======================= 10 · 结尾小测 + 分享卡 ======================= */
  function initQuiz() {
    var sec = $('#s10'), Q = SITE.quiz, stack = $('.quiz-stack', sec), msg = $('.quiz-msg', sec), share = $('.share', sec);
    var canvas = $('.share-canvas', sec), sealSvg = $('.share-seal', sec), answers = [];
    sealSvg.innerHTML = ART.seal;

    var render = function () {
      answers = [];
      stack.innerHTML = Q.map(function (q, i) {
        return '<div class="qsheet" data-i="' + i + '" style="z-index:' + (Q.length - i) + '"' + (i ? ' aria-hidden="true" inert' : '') + '>' +
          '<p class="qsheet-no">第 ' + (i + 1) + ' / ' + Q.length + ' 题</p><p class="qsheet-q">' + q.q + '</p>' +
          '<div class="qsheet-opts">' + q.options.map(function (o, j) { return '<button type="button" class="btn opt" data-j="' + j + '">' + o + '</button>'; }).join('') + '</div>' +
          '<svg class="mark" viewBox="0 0 60 48" aria-hidden="true"><path/></svg></div>';
      }).join('');
      msg.textContent = '';
    };
    var next = function (sh, i) {
      var go = function () {
        sh.setAttribute('aria-hidden', 'true'); sh.inert = true; sh.style.visibility = 'hidden';
        var nx = $('.qsheet[data-i="' + (i + 1) + '"]', stack);
        if (nx) {
          nx.removeAttribute('aria-hidden'); nx.inert = false;
          gsap.to(nx, { x: 0, y: 0, rotation: 0, duration: LY.reduced ? 0 : 0.5, ease: 'fu' });
          $('.opt', nx).focus({ preventScroll: true }); msg.textContent = '';
        } else showShare();
      };
      if (LY.reduced) go();
      else gsap.to(sh, { yPercent: -110, rotation: i % 2 ? 6 : -6, opacity: 0, duration: 0.7, ease: 'di', onComplete: go });
    };
    stack.addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b) return;
      var sh = b.closest('.qsheet'), i = +sh.dataset.i;
      if (sh.dataset.done) return; sh.dataset.done = '1';
      var q = Q[i], ok = +b.dataset.j === q.answer;
      answers[i] = ok;
      $$('.opt', sh).forEach(function (o, k) { o.disabled = true; if (k === q.answer) o.classList.add('is-right'); });
      LY.drawMark($('.mark', sh), ok);
      msg.textContent = ok ? '答对了。' : '正确答案是：' + q.options[q.answer] + '。';
      gsap.delayedCall(LY.reduced ? 0.8 : 1.1, function () { next(sh, i); });
    });

    /* —— 分享卡（canvas 绘制，可导出 PNG / SVG） —— */
    var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
    var labels = ['“皮”指的是', '大约多少道工序', '手工纸都叫宣纸吗'];
    var dateStr = function () { var d = new Date(); return d.getFullYear() + '.' + LY.pad(d.getMonth() + 1) + '.' + LY.pad(d.getDate()); };
    var firstGuess = function () {
      var fg = LY.session.get('ly-first-guess'); if (!fg) return '';
      var o = SITE.guess.options.filter(function (x) { return x.key === fg; })[0];
      return o ? '开头我猜的是：' + o.label + (fg === SITE.guess.answer ? '（猜对了）' : '') : '';
    };
    var draw = function (cv) {
      var ctx = cv.getContext('2d'), W = 900, H = 1200, serif = css('--f-serif'), xing = css('--f-xing'), kai = css('--f-kai'), sans = css('--f-sans');
      var ink = css('--ink'), ink2 = css('--ink-2'), bark = css('--bark'), y, k;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = css('--rice'); ctx.fillRect(0, 0, W, H);
      var deck = new Path2D(GEN.deckle(36, 36, W - 72, H - 72, { amp: 6, seed: 21 }));
      ctx.fillStyle = css('--sheet'); ctx.fill(deck);
      ctx.strokeStyle = 'rgba(154,150,142,.6)'; ctx.lineWidth = 1.5; ctx.stroke(deck);
      var r = GEN.rng(9); ctx.strokeStyle = 'rgba(122,86,56,.12)'; ctx.lineWidth = 1;
      for (k = 0; k < 40; k++) ctx.stroke(new Path2D(GEN.fiber(r, 80 + r() * 700, 80 + r() * 1040, 40 + r() * 90, r() * Math.PI, 0.3)));
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = ink2; ctx.font = '26px ' + sans; ctx.fillText('浙江 · 衢州 · 龙游', 96, 150);
      ctx.fillStyle = ink; ctx.font = '76px ' + xing; ctx.fillText('我认识了', 96, 250); ctx.fillText('一张龙游皮纸', 96, 340);
      ctx.strokeStyle = bark; ctx.lineWidth = 2; ctx.stroke(new Path2D(GEN.wave(96, 804, 400, 3, 8)));
      y = 490; ctx.font = '30px ' + sans;
      Q.forEach(function (q, i) {
        var ok = !!answers[i];
        ctx.save(); ctx.translate(96, y - 34); ctx.scale(0.75, 0.75);
        ctx.strokeStyle = ok ? bark : ink2; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.stroke(new Path2D(ok ? GEN.check() : GEN.cross())); ctx.restore();
        ctx.fillStyle = ink; ctx.fillText(labels[i] + '：' + q.options[q.answer], 156, y);
        y += 72;
      });
      var fg = firstGuess();
      if (fg) { ctx.fillStyle = ink2; ctx.font = '28px ' + sans; ctx.fillText(fg, 96, y + 16); }
      ctx.font = '54px ' + kai; ctx.fillStyle = ink; ctx.fillText('这张纸的故事，', 96, 880);
      var x = 96; [['从', ink], ['树皮', bark], ['开始。', ink]].forEach(function (s) { ctx.fillStyle = s[1]; ctx.fillText(s[0], x, 960); x += ctx.measureText(s[0]).width; });
      ctx.fillStyle = ink2; ctx.font = '22px ' + sans; ctx.fillText(dateStr(), 96, 1064); ctx.fillText(SITE.credit, 96, 1100);
    };
    /* 印章：读取页面上印章 SVG 的矩形，画进导出图（显示时用 SVG 叠层做按压动画） */
    var sealRects = function () {
      return $$('rect', sealSvg).map(function (rc) {
        return { x: +rc.getAttribute('x'), y: +rc.getAttribute('y'), w: +rc.getAttribute('width'), h: +rc.getAttribute('height'), rx: +(rc.getAttribute('rx') || 0), glyph: !!rc.closest('[data-part="glyph"]') };
      });
    };
    var SEAL = { x: 684, y: 975, s: 135, rot: -4 };
    var drawSeal = function (ctx) {
      ctx.save();
      ctx.translate(SEAL.x + SEAL.s / 2, SEAL.y + SEAL.s / 2); ctx.rotate(SEAL.rot * Math.PI / 180);
      ctx.translate(-SEAL.s / 2, -SEAL.s / 2); ctx.scale(SEAL.s / 120, SEAL.s / 120);
      sealRects().forEach(function (q) {
        ctx.fillStyle = q.glyph ? css('--sheet') : css('--bark');
        ctx.beginPath();
        if (q.rx && ctx.roundRect) ctx.roundRect(q.x, q.y, q.w, q.h, q.rx); else ctx.rect(q.x, q.y, q.w, q.h);
        ctx.fill();
      });
      ctx.restore();
    };
    var download = function (url, name) {
      var a = document.createElement('a'); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    };
    var showShare = function () {
      msg.textContent = '三道题做完了。这是你的卡片：';
      draw(canvas);
      /* 行书只在这里第一次用到：字体到了再画一遍，免得标题落成后备字体 */
      if (document.fonts) document.fonts.load('76px "Longyou Xing"', '我认识了一张龙游皮纸').then(function () { draw(canvas); });
      share.hidden = false; stack.hidden = true; LY.refresh();
      if (LY.reduced) { gsap.set(sealSvg, { rotation: SEAL.rot }); return; }
      gsap.fromTo(canvas, { filter: 'blur(6px) grayscale(1) brightness(.86)' }, { filter: 'blur(0px) grayscale(0) brightness(1)', duration: 1.5, ease: 'lao' });
      gsap.fromTo(sealSvg, { scale: 1.3, opacity: 0, rotation: -10 }, { scale: 1, opacity: 1, rotation: SEAL.rot, duration: 0.9, ease: 'elastic.out(1,.7)', delay: 1.3 });
    };
    $('.share-png', sec).addEventListener('click', function () {
      var c = document.createElement('canvas'); c.width = 900; c.height = 1200;
      draw(c); drawSeal(c.getContext('2d'));
      c.toBlob(function (b) { if (b) download(URL.createObjectURL(b), '我认识了一张龙游皮纸.png'); }, 'image/png');
    });
    $('.share-svg', sec).addEventListener('click', function () {
      var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
      var serif = "Songti SC, STSong, SimSun, serif", kai = "Kaiti SC, STKaiti, KaiTi, serif", sans = "PingFang SC, Microsoft YaHei, sans-serif";
      var t = function (x, y, size, fam, fill, s) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-family="' + fam + '" fill="' + fill + '">' + esc(s) + '</text>'; };
      var body = '', y = 490;
      Q.forEach(function (q, i) {
        var ok = !!answers[i];
        body += '<path transform="translate(96 ' + (y - 34) + ') scale(.75)" d="' + (ok ? GEN.check() : GEN.cross()) + '" fill="none" stroke="' + (ok ? '#7A5638' : '#5E5B55') + '" stroke-width="4.5" stroke-linecap="round"/>';
        body += t(156, y, 30, sans, '#1C1B19', labels[i] + '：' + q.options[q.answer]);
        y += 72;
      });
      var fg = firstGuess(); if (fg) body += t(96, y + 16, 28, sans, '#5E5B55', fg);
      var seal = '<g transform="translate(' + (SEAL.x + SEAL.s / 2) + ' ' + (SEAL.y + SEAL.s / 2) + ') rotate(' + SEAL.rot + ') translate(' + (-SEAL.s / 2) + ' ' + (-SEAL.s / 2) + ') scale(' + (SEAL.s / 120) + ')">' +
        sealRects().map(function (q) { return '<rect x="' + q.x + '" y="' + q.y + '" width="' + q.w + '" height="' + q.h + '" rx="' + q.rx + '" fill="' + (q.glyph ? '#FBF9F4' : '#7A5638') + '"/>'; }).join('') + '</g>';
      var svgStr = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200">' +
        '<rect width="900" height="1200" fill="#E7DFCF"/><path d="' + GEN.deckle(36, 36, 828, 1128, { amp: 6, seed: 21 }) + '" fill="#FBF9F4" stroke="#9A968E"/>' +
        t(96, 150, 26, sans, '#5E5B55', '浙江 · 衢州 · 龙游') + t(96, 250, 64, serif, '#1C1B19', '我认识了') + t(96, 336, 64, serif, '#1C1B19', '一张龙游皮纸') +
        '<path d="' + GEN.wave(96, 804, 400, 3, 8) + '" fill="none" stroke="#7A5638" stroke-width="2"/>' + body +
        t(96, 880, 54, kai, '#1C1B19', '这张纸的故事，') +
        '<text x="96" y="960" font-size="54" font-family="' + kai + '" fill="#1C1B19">从<tspan fill="#7A5638">树皮</tspan>开始。</text>' +
        t(96, 1064, 22, sans, '#5E5B55', dateStr()) + t(96, 1100, 22, sans, '#5E5B55', SITE.credit) + seal + '</svg>';
      download(URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml' })), '我认识了一张龙游皮纸.svg');
    });
    $('.quiz-retry', sec).addEventListener('click', function () {
      share.hidden = true; stack.hidden = false; render(); LY.refresh();
      $('.opt', stack).focus({ preventScroll: true });
    });
    if (SITE.surveyUrl) { var sv = $('.survey', sec); $('a', sv).href = SITE.surveyUrl; sv.hidden = false; }
    render();
  }

  /* ======================= ·· 资料来源（页脚抽屉） ======================= */
  function initSources() {
    var sec = $('#src'), list = $('.src-list', sec);
    $('.src-asof', sec).textContent = SITE.sourcesAsOf;
    list.innerHTML = SITE.sources.map(function (g, i) {
      return '<div class="src-group"><button type="button" class="acc-btn" aria-expanded="false" aria-controls="srcg' + i + '"><span>' + g.group + '</span><span aria-hidden="true">' + g.items.length + '</span></button>' +
        '<div class="acc-panel" id="srcg' + i + '" hidden><ul class="src-items">' + g.items.map(function (it) {
          return '<li><span class="src-code">' + it.code + '</span><span class="src-type">' + it.type + '</span><span>' +
            (it.url ? '<a class="u" href="' + it.url + '" target="_blank" rel="noopener">' + it.title + ' ↗</a>' : it.title) + '</span></li>';
        }).join('') + '</ul></div></div>';
    }).join('');
    $$('.src-group', list).forEach(function (g) { LY.accordion($('.acc-btn', g), $('.acc-panel', g)); });
    if (LY.reduced) return;
    gsap.from($('.src-in', sec), { yPercent: -18, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 30%', scrub: true } });
    gsap.from($$('.src-mark span', sec), { yPercent: 100, opacity: 0, duration: 1.2, ease: 'lao', stagger: 0.08, scrollTrigger: { trigger: $('.src-mark', sec), start: 'top 95%', once: true } });
  }

  /* ======================= 启动 ======================= */
  var safe = function (name, fn) { try { fn(); } catch (e) { if (window.console) console.error('[init ' + name + ']', e); } };
  safe('nav', LY.initNav);
  safe('loader', LY.initLoader);
  safe('fit', LY.initFit);
  safe('hero', initHero);
  safe('guess', initGuess);
  safe('thirty', initThirty);
  safe('drum', initDrum);
  safe('interlude', function () { LY.marquee($('.interlude .marquee'), '先慢 · 再快 · 后缓 · ', 4); });
  safe('lao', initLao);
  safe('cmp', initCmp);
  safe('sort', initSort);
  safe('uses', initUses);
  safe('time', initTime);
  safe('why', initWhy);
  safe('quiz', initQuiz);
  safe('sources', initSources);
  safe('highlights', LY.initHighlights);
  safe('reveals', LY.initReveals);
  safe('chapters', LY.initChapters);
  safe('cursor', LY.initCursor);
  safe('underlines', function () { LY.initUnderlines(document); });
  ScrollTrigger.refresh();

  /* 减弱动效开关重载后，回到原来的章节 */
  var jump = LY.session.get('ly-jump');
  if (jump) {
    LY.session.del('ly-jump');
    window.addEventListener('load', function () { setTimeout(function () {
      ScrollTrigger.refresh(); LY.scrollTo('#' + jump, true);
      requestAnimationFrame(function () { ScrollTrigger.update(); if (LY.syncChapter) LY.syncChapter(); });
    }, 300); });
  }
})();
