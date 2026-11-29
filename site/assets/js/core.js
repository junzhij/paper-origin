/* =========================================================================
   core.js — 全局系统：缓动、Lenis、刷新、拆字、导航、进度、药丸、光标
   经典脚本（不是 module），保证 file:// 双击可运行
   ========================================================================= */
(function () {
  'use strict';
  var LY = window.LY = {};
  var html = document.documentElement;

  gsap.registerPlugin(ScrollTrigger, CustomEase, DrawSVGPlugin);
  /* 三条缓动：捞（先慢→再快→后缓）/ 浮 / 滴 */
  CustomEase.create('lao', 'M0,0 C0.625,0.05 0,1 1,1');
  CustomEase.create('fu',  'M0,0 C0.22,0.85 0.3,1 1,1');
  CustomEase.create('di',  'M0,0 C0.5,0 0.75,0 1,1');

  /* ---------- 工具 ---------- */
  LY.$ = function (s, r) { return (r || document).querySelector(s); };
  LY.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  LY.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  LY.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  LY.store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  LY.session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  LY.part = function (root, name) { return root.querySelector('[data-part="' + name + '"]'); };
  LY.parts = function (root, name) { return LY.$$('[data-part="' + name + '"]', root); };

  /* ---------- 环境 ---------- */
  LY.mq = {
    desk: matchMedia('(min-width: 992px)'),
    phone: matchMedia('(max-width: 767px)'),
    fine: matchMedia('(pointer: fine)'),
    osReduce: matchMedia('(prefers-reduced-motion: reduce)')
  };
  LY.reduced = html.classList.contains('is-reduced');
  LY.isPhone = function () { return LY.mq.phone.matches; };
  LY.full = function () { return LY.mq.desk.matches && !LY.reduced; };   /* pin 与全功能 */

  /* ---------- Lenis ↔ ScrollTrigger ---------- */
  LY.lenis = null;
  if (!LY.reduced && !LY.isPhone() && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.8 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); });
    LY.lenis = lenis;
  }
  if (LY.isPhone()) ScrollTrigger.config({ ignoreMobileResize: true });
  LY.stopScroll = function () { if (LY.lenis) LY.lenis.stop(); };
  LY.startScroll = function () { if (LY.lenis) LY.lenis.start(); };
  LY.scrollTo = function (target, immediate) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (LY.lenis) LY.lenis.scrollTo(el, { immediate: !!immediate, duration: 1.4, easing: function (t) { return 1 - Math.pow(1 - t, 3); } });
    else el.scrollIntoView({ behavior: (LY.reduced || immediate) ? 'auto' : 'smooth', block: 'start' });
    var sec = el.closest('.sec') || el;
    if (!sec.hasAttribute('tabindex')) sec.setAttribute('tabindex', '-1');
    try { sec.focus({ preventScroll: true }); } catch (e) {}
  };
  /* 页内锚点统一走平滑滚动 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    LY.scrollTo(el);
  });

  /* ---------- 刷新时机 ---------- */
  LY.refresh = (function () {
    var t;
    return function () { clearTimeout(t); t = setTimeout(function () { ScrollTrigger.refresh(); }, 200); };
  })();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(LY.refresh);
  window.addEventListener('load', LY.refresh);

  /* ---------- 拆字（中文逐字；保留 sr-only 原文） ---------- */
  LY.split = function (el) {
    var text = el.textContent.replace(/\s+/g, function (m) { return m.indexOf('\n') > -1 ? '' : m; });
    var vis = document.createElement('span');
    vis.className = 'split'; vis.setAttribute('aria-hidden', 'true');
    (function walk(node, parent) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          var s = n.textContent.replace(/\n\s*/g, '');
          for (var i = 0; i < s.length; i++) {
            var c = document.createElement('span'); c.className = 'ch'; c.textContent = s[i]; parent.appendChild(c);
          }
        } else if (n.nodeName === 'BR') {
          parent.appendChild(document.createElement('br'));
        } else if (n.nodeType === 1 && !n.classList.contains('sr-only') && !n.classList.contains('src')) {
          var clone = n.cloneNode(false); parent.appendChild(clone); walk(n, clone);
        }
      });
    })(el, vis);
    var kept = LY.$$('.src', el);
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
    el.textContent = '';
    el.appendChild(sr); el.appendChild(vis);
    kept.forEach(function (k) { el.appendChild(k); });
    return LY.$$('.ch', vis);
  };

  /* 字符滚动切换（A4） */
  LY.roll = function (el, text) {
    el.textContent = text;
    if (LY.reduced) return;
    var chars = LY.split(el);
    gsap.from(chars, { yPercent: 100, opacity: 0, duration: 0.5, ease: 'fu', stagger: 0.03 });
  };

  /* ---------- Fit-to-width 大字 ---------- */
  LY.fit = function (el) {
    var lines = LY.$$('.line-in', el);
    if (!lines.length) return;
    var max = parseFloat(getComputedStyle(el).getPropertyValue('--fit-max')) || 160;
    var target = el.clientWidth, fs = parseFloat(getComputedStyle(el).fontSize);
    for (var i = 0; i < 5; i++) {
      el.style.fontSize = fs + 'px';
      var w = Math.max.apply(null, lines.map(function (l) { return l.scrollWidth; }));
      if (!w) break;
      var next = Math.min(max, fs * target / w);
      if (Math.abs(next - fs) < 0.5) { fs = next; break; }
      fs = next;
    }
    el.style.fontSize = fs + 'px';
  };
  LY.initFit = function () {
    LY.$$('[data-fit]').forEach(function (el) {
      var run = function () { LY.fit(el); LY.refresh(); };
      run();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      if (window.ResizeObserver) {
        var w = 0;
        new ResizeObserver(function (en) {
          var nw = Math.round(en[0].contentRect.width);
          if (nw !== w) { w = nw; LY.fit(el); }
        }).observe(el.parentElement);
      }
    });
  };

  /* ---------- 手风琴（C8） ---------- */
  LY.accordion = function (btn, panel) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      gsap.killTweensOf(panel);
      if (open) {
        panel.hidden = false;
        if (LY.reduced) { LY.refresh(); return; }
        gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.3, ease: 'fu', onComplete: function () { panel.style.height = ''; LY.refresh(); } });
      } else {
        if (LY.reduced) { panel.hidden = true; LY.refresh(); return; }
        gsap.to(panel, { height: 0, duration: 0.3, ease: 'fu', onComplete: function () { panel.hidden = true; panel.style.height = ''; LY.refresh(); } });
      }
    });
  };

  /* ---------- 方向感知跑马灯（B6） ---------- */
  LY.marquee = function (wrap, text, reps) {
    var track = LY.$('.marquee-track', wrap);
    track.innerHTML = '';
    for (var i = 0; i < (reps || 4) * 2; i++) {
      var u = document.createElement('span'); u.className = 'marquee-unit'; u.textContent = text; track.appendChild(u);
    }
    if (LY.reduced) return;
    var tw = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1, paused: true });
    tw.totalTime(tw.duration() * 50);          /* 留出倒放空间 */
    ScrollTrigger.create({
      trigger: wrap, start: 'top bottom', end: 'bottom top',
      onToggle: function (s) { s.isActive ? tw.play() : tw.pause(); },
      onUpdate: function (s) { gsap.to(tw, { timeScale: s.direction === 1 ? 1 : -1, duration: 0.5, overwrite: true }); }
    });
  };

  /* ---------- 通用滚动动效 ---------- */
  LY.initHighlights = function () {                    /* B1 宣言被“写出来” */
    LY.$$('[data-highlight]').forEach(function (el) {
      if (el.dataset.highlight === 'manual' || el.closest('.s-hero')) return;
      if (LY.reduced) return;
      var chars = LY.split(el);
      gsap.fromTo(chars, { opacity: 0.15 }, {
        opacity: 1, ease: 'none', stagger: 0.03,
        scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: true }
      });
    });
  };
  LY.initReveals = function () {                       /* B2 通用入场 */
    if (LY.reduced) return;
    LY.$$('[data-reveal]').forEach(function (el) {
      gsap.from(el.children, { y: 40, opacity: 0, duration: 1, ease: 'lao', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
    });
    LY.$$('.h2').forEach(function (h) {
      if (h.closest('.s-hero')) return;
      gsap.from(LY.$$('.line', h), { y: '0.5em', opacity: 0, duration: 1.2, ease: 'lao', stagger: 0.1,
        scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
    });
  };

  /* ---------- 手绘勾叉（G07） ---------- */
  LY.drawMark = function (svg, ok, delay) {
    var p = LY.$('path', svg);
    p.setAttribute('d', ok ? GEN.check() : GEN.cross());
    svg.classList.toggle('is-ok', !!ok); svg.classList.toggle('is-no', !ok);
    if (LY.reduced) { gsap.set(p, { drawSVG: '100%' }); return; }
    gsap.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: 'fu', delay: delay || 0 });
  };

  /* ---------- 导航：目录、进度轨、减弱动效开关 ---------- */
  LY.initNav = function () {
    var ch = SITE.chapters, rail = LY.$('.rail-list'), idx = LY.$('.index-list');
    /* 离开顶部后给导航垫一层渐隐底色，免得正文从文字底下穿过去 */
    var onScroll = function () { html.classList.toggle('is-scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    ch.forEach(function (c) {
      rail.insertAdjacentHTML('beforeend', '<li><button type="button" data-go="#' + c.id + '"><span class="sr-only">' + c.no + ' </span><span class="rail-tick" aria-hidden="true"></span><span class="rail-name">' + c.short + '</span></button></li>');
      idx.insertAdjacentHTML('beforeend', '<li><a href="#' + c.id + '"><span class="index-no">' + c.no + '</span><span class="index-name">' + c.short + '</span></a></li>');
    });
    rail.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) LY.scrollTo(b.dataset.go); });

    var dlg = LY.$('#index'), last = null;
    var focusables = function () { return LY.$$('a, button', dlg); };
    var open = function () {
      last = document.activeElement;
      dlg.hidden = false; LY.stopScroll();
      if (!LY.reduced) {
        gsap.fromTo(dlg, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'lao' });
        gsap.from(LY.$$('li', idx), { y: 20, opacity: 0, stagger: 0.03, duration: 0.6, ease: 'fu', delay: 0.2 });
      }
      var cur = LY.$('a[href="#' + (LY.current || 's0') + '"]', idx);
      (cur || focusables()[0]).focus();
    };
    var close = function (go) {
      var done = function () {
        dlg.hidden = true; gsap.set(dlg, { clearProps: 'clipPath' }); LY.startScroll();
        if (go) LY.scrollTo(go); else if (last) last.focus();
      };
      if (LY.reduced) done();
      else gsap.to(dlg, { clipPath: 'inset(100% 0 0 0)', duration: 0.5, ease: 'di', onComplete: done });
    };
    LY.$$('[aria-controls="index"]').forEach(function (b) { b.addEventListener('click', open); });
    LY.$('.index-close').addEventListener('click', function () { close(); });
    idx.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); e.stopPropagation(); close(a.getAttribute('href'));
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(), first = f[0], lastF = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastF.focus(); }
      else if (!e.shiftKey && document.activeElement === lastF) { e.preventDefault(); first.focus(); }
    });

    /* 减弱动效开关：存偏好 → 记住当前章节 → 重载 */
    var rb = LY.$('.nav-reduce');
    rb.setAttribute('aria-pressed', String(LY.reduced));
    rb.textContent = LY.reduced ? '恢复动效' : '减弱动效';
    if (LY.mq.osReduce.matches) { rb.disabled = true; rb.title = '系统已开启“减弱动态效果”'; rb.textContent = '已减弱（系统）'; }
    rb.addEventListener('click', function () {
      LY.store.set('ly-reduce', LY.reduced ? '0' : '1');
      LY.session.set('ly-intro', '1');
      LY.session.set('ly-jump', LY.current || 's0');
      location.reload();
    });
  };

  /* ---------- 章节追踪：药丸 + 进度轨 + 自动明暗（B9 / B10） ---------- */
  LY.initChapters = function () {
    var ch = SITE.chapters, no = LY.$('.pill-no'), sep = LY.$('.pill-sep'), label = LY.$('.pill-label'), act = LY.$('.pill-act');
    var btns = LY.$$('.rail-list button'), cur = -1;
    var set = function (i) {
      if (i === cur) return;
      cur = i; var c = ch[i]; LY.current = c.id;
      btns.forEach(function (b, j) { b.classList.toggle('is-on', j === i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      var numbered = /^\d+$/.test(c.no);
      no.textContent = numbered ? c.no : '';
      no.hidden = sep.hidden = !numbered;
      LY.roll(label, c.short);
      var a = SITE.pillActions[c.id];
      if (a) { act.hidden = false; act.textContent = a.label; act.dataset.go = a.target; } else act.hidden = true;
    };
    var trs = [];
    ch.forEach(function (c, i) {
      var el = document.getElementById(c.id); if (!el) return;
      trs[i] = ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) set(i); } });
    });
    /* 刷新或瞬间跳转后 onToggle 可能不触发：直接按当前位置重新对一次 */
    LY.syncChapter = function () {
      var y = window.scrollY;
      for (var i = 0; i < trs.length; i++) if (trs[i] && y >= trs[i].start && y < trs[i].end) { set(i); return; }
    };
    ScrollTrigger.addEventListener('refresh', LY.syncChapter);
    act.addEventListener('click', function () { LY.scrollTo(act.dataset.go); });
    set(0);

    LY.$$('[data-theme="dark"]').forEach(function (sec) {
      var box = LY.$('.panel-in', sec) || sec;
      ScrollTrigger.create({ trigger: box, start: 'top 30px', end: 'bottom 30px', toggleClass: { targets: html, className: 'nav-dark' } });
      ScrollTrigger.create({ trigger: box, start: 'top bottom-=40', end: 'bottom bottom-=40', toggleClass: { targets: html, className: 'pill-dark' } });
    });
  };

  /* ---------- 光标与点击涟漪（C7） ---------- */
  LY.initCursor = function () {
    if (LY.reduced || !LY.mq.fine.matches) return;
    html.classList.add('has-cursor');
    var c = LY.$('.cursor');
    LY.$('.cursor-mould', c).innerHTML = '<g transform="translate(6 9) scale(.175)">' + ART['mould-top'] + '</g>';
    var xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'fu' }), yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'fu' });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      xTo(e.clientX); yTo(e.clientY);
      var t = e.target.closest ? e.target : null, st = '';
      if (t && t.closest('[data-cursor]')) st = t.closest('[data-cursor]').dataset.cursor;
      else if (t && t.closest('a, button, [role="slider"], summary, label, .chip-btn')) st = 'link';
      if (c.dataset.state !== st) c.dataset.state = st;
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = document.createElement('div'); r.className = 'ripple';
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      r.innerHTML = '<i></i><i></i>'; document.body.appendChild(r);
      var rings = LY.$$('i', r);
      gsap.fromTo(rings, { scale: 0, opacity: 1 }, { scale: function (i) { return 1 - i * 0.35; }, opacity: 0, duration: 0.6, ease: 'fu', stagger: 0.08, onComplete: function () { r.remove(); } });
    }, { passive: true });
  };

  /* ---------- 手绘下划线（C4） ---------- */
  LY.initUnderlines = function (root) {
    if (LY.reduced) return;
    LY.$$('a.u', root).forEach(function (a) {
      if (a.dataset.uline) return; a.dataset.uline = '1';
      a.addEventListener('pointerenter', function () {
        var s = LY.$('.u-line', a);
        if (!s) {
          s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          s.setAttribute('class', 'u-line'); s.setAttribute('viewBox', '0 0 200 14');
          s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
          s.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
          a.appendChild(s);
        }
        var p = LY.$('path', s);
        p.setAttribute('d', GEN.underlines[(Math.random() * GEN.underlines.length) | 0]);
        gsap.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: 'fu', overwrite: true });
      });
      a.addEventListener('pointerleave', function () {
        var p = LY.$('.u-line path', a);
        if (p) gsap.to(p, { drawSVG: '100% 100%', duration: 0.35, ease: 'di', overwrite: true });
      });
    });
  };

  /* ---------- 纸纹底（G01） ---------- */

  /* ---------- 开场（L） ---------- */
  LY.intro = new Promise(function (resolve) { LY._introDone = resolve; });
  LY.initLoader = function () {
    var L = LY.$('.loader');
    var finish = function () {
      if (L && L.parentNode) L.parentNode.removeChild(L);
      html.classList.remove('intro-on'); LY.startScroll(); LY._introDone();
    };
    if (!html.classList.contains('intro-on')) { finish(); return; }
    LY.session.set('ly-intro', '1');
    LY.stopScroll();
    var stack = LY.$('.loader-stack', L), n = LY.isPhone() ? 3 : 5;
    var W = Math.round(Math.min(innerWidth * 0.42, 380)), H = Math.round(W * 1.3);
    for (var i = 0; i < n; i++) {
      stack.insertAdjacentHTML('beforeend', '<svg class="loader-sheet" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + W + 'px;height:' + H + 'px"><path d="' + GEN.deckle(4, 4, W - 8, H - 8, { amp: 3, seed: 11 + i }) + '"/></svg>');
    }
    var sheets = LY.$$('.loader-sheet', stack), top = sheets.slice(1).reverse();
    var mark = LY.split(LY.$('.loader-mark', L));
    var scale = Math.max(innerWidth / W, innerHeight / H) * 1.2;
    var tl = gsap.timeline({ onComplete: finish });
    tl.from(sheets, { y: 70, rotation: function (k) { return (k - n / 2) * 3; }, opacity: 0, duration: 0.8, ease: 'lao', stagger: 0.06 })
      .from(mark, { yPercent: 100, opacity: 0, duration: 0.7, ease: 'lao', stagger: 0.03 }, 0.2)
      .to(top, { yPercent: -150, rotation: function (k) { return k % 2 ? 7 : -6; }, duration: 0.5, ease: 'di', stagger: 0.07 }, '+=0.05')
      .to(sheets[0], { scale: scale, duration: 0.55, ease: 'lao' }, '-=0.25')
      .to(mark, { opacity: 0, duration: 0.2 }, '<')
      .to(L, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'lao' }, '-=0.15');
    LY.$('.loader-skip', L).addEventListener('click', function () { tl.progress(1); });
  };
})();
