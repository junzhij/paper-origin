/* =========================================================================
   gen.js — 代码生成的 SVG（G 类，见《SVG需求清单.md》第 3 节）
   全部用 seed 化随机数：同一 seed 每次生成同样的图形，便于截图对比。
   ========================================================================= */
(function () {
  'use strict';
  var G = window.GEN = {};
  var f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };

  /* mulberry32 */
  G.rng = function (seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* 1D 平滑噪声：返回 f(x) ∈ [-1, 1] */
  G.noise1 = function (rand, n) {
    n = n || 64;
    var v = [];
    for (var i = 0; i < n; i++) v.push(rand() * 2 - 1);
    return function (x) {
      var i0 = Math.floor(x), f = x - i0, s = f * f * (3 - 2 * f);
      var a = v[((i0 % n) + n) % n], b = v[(((i0 + 1) % n) + n) % n];
      return a + (b - a) * s;
    };
  };

  /* G02 纸张毛边：矩形四边加噪声位移，返回 path d */
  G.deckle = function (x, y, w, h, o) {
    o = o || {};
    var amp = o.amp == null ? 4 : o.amp, step = o.step || 12;
    var n = G.noise1(G.rng(o.seed || 1), 97), k = 0, pts = [], px, py;
    var nx = function () { return n((k++) * 0.55) * amp; };
    for (px = 0; px <= w; px += step) pts.push([x + px, y + nx()]);
    for (py = step; py <= h; py += step) pts.push([x + w + nx(), y + py]);
    for (px = w - step; px >= 0; px -= step) pts.push([x + px, y + h + nx()]);
    for (py = h - step; py > step * 0.5; py -= step) pts.push([x + nx(), y + py]);
    return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' L') + ' Z';
  };

  /* G03 单根纤维：三次贝塞尔 */
  G.fiber = function (rand, x, y, len, angle, curl) {
    var c = Math.cos(angle), s = Math.sin(angle), k = curl || 0.25;
    var x3 = x + c * len, y3 = y + s * len;
    var nx = -s, ny = c;
    var b1 = (rand() * 2 - 1) * len * k, b2 = (rand() * 2 - 1) * len * k;
    return 'M' + f1(x) + ' ' + f1(y) +
      ' C' + f1(x + c * len * 0.33 + nx * b1) + ' ' + f1(y + s * len * 0.33 + ny * b1) +
      ' ' + f1(x + c * len * 0.66 + nx * b2) + ' ' + f1(y + s * len * 0.66 + ny * b2) +
      ' ' + f1(x3) + ' ' + f1(y3);
  };

  /* 微波浪横线（时间轴纤维线、分隔线） */
  G.wave = function (x0, x1, y, amp, seed, step) {
    step = step || 18;
    var n = G.noise1(G.rng(seed || 3), 101), d = 'M' + f1(x0) + ' ' + f1(y + n(0) * amp), i = 1;
    for (var x = x0 + step; x < x1; x += step) d += ' L' + f1(x) + ' ' + f1(y + n(i++ * 0.35) * amp);
    return d + ' L' + f1(x1) + ' ' + f1(y + n(i * 0.35) * amp);
  };

  /* G01 纸纹：渲染一次成平铺小图（不给整个视口套实时 filter） */
  G.grainTile = function (size, seed) {
    size = size || 220;
    var c = document.createElement('canvas'); c.width = c.height = size;
    var ctx = c.getContext('2d'); if (!ctx) return '';
    var img = ctx.createImageData(size, size), r = G.rng(seed || 7);
    for (var i = 0; i < img.data.length; i += 4) {
      var dark = r() < 0.5;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 40 : 255;
      img.data[i + 3] = (r() * (dark ? 16 : 10)) | 0;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = 'rgba(122,86,56,.07)'; ctx.lineWidth = 0.7;
    for (var j = 0; j < 12; j++) {
      var x = 20 + r() * (size - 40), y = 20 + r() * (size - 40), a = r() * Math.PI, L = 20 + r() * 40;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + Math.cos(a) * L * .3 + r() * 8, y + Math.sin(a) * L * .3 + r() * 8,
        x + Math.cos(a) * L * .7 - r() * 8, y + Math.sin(a) * L * .7 - r() * 8,
        x + Math.cos(a) * L, y + Math.sin(a) * L);
      ctx.stroke();
    }
    return c.toDataURL('image/png');
  };

  /* G07 手绘勾叉（viewBox 0 0 60 48），每次略有抖动 */
  G.check = function () {
    var j = function () { return (Math.random() * 3 - 1.5); };
    return 'M' + f1(8 + j()) + ' ' + f1(26 + j()) + ' C' + f1(13) + ' ' + f1(30 + j()) + ' ' + f1(17) + ' ' + f1(35 + j()) +
      ' ' + f1(22 + j()) + ' ' + f1(40 + j()) + ' C' + f1(30 + j()) + ' ' + f1(28) + ' ' + f1(40) + ' ' + f1(17 + j()) +
      ' ' + f1(52 + j()) + ' ' + f1(8 + j());
  };
  G.cross = function () {
    var j = function () { return (Math.random() * 3 - 1.5); };
    return 'M' + f1(14 + j()) + ' ' + f1(10 + j()) + ' C' + f1(26) + ' ' + f1(20) + ' ' + f1(36) + ' ' + f1(30) + ' ' + f1(46 + j()) + ' ' + f1(40 + j()) +
      ' M' + f1(46 + j()) + ' ' + f1(10 + j()) + ' C' + f1(36) + ' ' + f1(20) + ' ' + f1(24) + ' ' + f1(30) + ' ' + f1(14 + j()) + ' ' + f1(40 + j());
  };

  /* G09 手绘下划线 5 种（viewBox 0 0 200 14） */
  G.underlines = [
    'M2 9 C 50 5, 120 11, 198 6',
    'M2 7 C 40 11, 110 4, 198 9',
    'M4 10 C 60 8, 140 8, 196 4',
    'M2 6 C 70 10, 90 5, 150 9 S 190 6, 198 7',
    'M3 8 C 30 6, 60 11, 100 8 S 170 5, 197 9'
  ];

  /* ----------------------------------------------------------------------
     S01 树皮块【占位】：程序生成，分组和正式版一致
     viewBox 0 0 800 500；返回 { markup, plates, platesMarkup, sheetMarkup }
     ---------------------------------------------------------------------- */
  G.barkArt = function (seed, opt) {
    opt = opt || {};
    var idp = opt.idp || 'bk', tex = opt.tex || '';
    var r = G.rng(seed || 7), nTop = G.noise1(r, 50), nBot = G.noise1(r, 50), nSeam = G.noise1(r, 80);
    var X0 = 60, X1 = 740;
    var topY = function (x) { return 172 + nTop(x / 70) * 12; };
    var botY = function (x) { return 328 + nBot(x / 70) * 12; };
    /* 接缝 x 位置 */
    var xs = [X0], cnt = 6;
    for (var i = 1; i < cnt; i++) xs.push(X0 + (X1 - X0) * i / cnt + (r() * 2 - 1) * 22);
    xs.push(X1);
    var seam = function (k, t) {
      var x = xs[k] + ((k === 0 || k === cnt) ? 0 : nSeam(k * 7 + t * 4) * 12);
      return [x, topY(x) + (botY(x) - topY(x)) * t];
    };
    var plates = [], cracks = [], lent = [];
    for (var p = 0; p < cnt; p++) {
      var pts = [], t, x;
      for (t = 0; t <= 1.0001; t += 1 / 8) pts.push(seam(p, 1 - t));          /* 左缝向上 */
      for (x = seam(p, 0)[0] + 18; x < seam(p + 1, 0)[0]; x += 18) pts.push([x, topY(x)]);
      for (t = 0; t <= 1.0001; t += 1 / 8) pts.push(seam(p + 1, t));          /* 右缝向下 */
      for (x = seam(p + 1, 1)[0] - 18; x > seam(p, 1)[0]; x -= 18) pts.push([x, botY(x)]);
      var d = 'M' + pts.map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join(' L') + ' Z';
      var cx = (xs[p] + xs[p + 1]) / 2, cy = 250;
      /* 皮孔：横向短纹 */
      var ld = '';
      for (var l = 0; l < 7; l++) {
        var lx = xs[p] + 14 + r() * (xs[p + 1] - xs[p] - 34), ly = topY(lx) + 18 + r() * (botY(lx) - topY(lx) - 36);
        ld += 'M' + f1(lx) + ' ' + f1(ly) + ' h' + f1(6 + r() * 9) + ' ';
      }
      plates.push({ d: d, cx: cx, cy: cy, lent: ld, tone: p % 2 });
      if (p > 0) {
        var cd = 'M' + seam(p, 0).map(f1).join(' ');
        for (t = 1 / 8; t <= 1.0001; t += 1 / 8) cd += ' L' + seam(p, t).map(f1).join(' ');
        cracks.push(cd);
      }
    }
    /* 树块内部的短裂纹 */
    for (var c = 0; c < 8; c++) {
      var sx = X0 + 40 + r() * (X1 - X0 - 80), sy = 200 + r() * 100;
      cracks.push(G.fiber(r, sx, sy, 24 + r() * 40, (r() - .5) * .5, .3));
    }
    /* 内皮纤维：在树皮条里平行于长边；flat = 躺平后的位置（铺在纸上） */
    var fibers = [];
    for (var f = 0; f < 46; f++) {
      var fy = 190 + r() * 120, fx = 70 + r() * 80, flen = 420 + r() * 240;
      var dIn = G.fiber(r, fx, fy, Math.min(flen, 720 - fx), (r() - .5) * .08, .04);
      var ty = 162 + (f / 45) * 176 + (r() - .5) * 8, tx = 130 + r() * 60, tlen = 440 + r() * 90;
      var dFlat = G.fiber(r, tx, ty, Math.min(tlen, 670 - tx), (r() - .5) * .12, .05);
      fibers.push({ d: dIn, flat: dFlat, fx: (r() - .5) * 120, fy: (r() - .5) * 160, fr: (r() - .5) * 30 });
    }
    var sheetD = G.deckle(110, 140, 580, 220, { amp: 5, seed: (seed || 7) + 3 });

    /* 有纹理图时：底色 → 纹理（按整条树皮的范围 slice，拼起来是连续的一张）→ 暖棕罩色；没有图就退回纯色 + 手画皮孔 */
    var platesMarkup = plates.map(function (pl, i) {
      var cid = idp + '-pc' + i;
      return '<g data-part="plate" data-cx="' + f1(pl.cx) + '" data-cy="' + pl.cy + '">' +
        '<path class="' + (pl.tone ? 'f-bark2' : 'f-bark') + '" d="' + pl.d + '"/>' +
        (tex
          ? '<clipPath id="' + cid + '"><path d="' + pl.d + '"/></clipPath>' +
            '<image class="bark-tex" href="' + tex + '" x="' + X0 + '" y="150" width="' + (X1 - X0) + '" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + cid + ')"/>' +
            '<path class="bark-tint' + (pl.tone ? ' is-alt' : '') + '" d="' + pl.d + '"/>'
          : '<path class="ln ln-1 c-paper op-50" d="' + pl.lent + '"/>') +
        '</g>';
    }).join('');
    var sheetMarkup = '<path class="f-sheet sheet-edge" d="' + sheetD + '"/>';

    var markup =
      '<defs><clipPath id="hero-sheet-clip"><circle cx="400" cy="250" r="0"/></clipPath></defs>' +
      '<g data-part="sheet" clip-path="url(#hero-sheet-clip)">' + sheetMarkup + '</g>' +
      '<g data-part="inner">' + fibers.map(function (fb) {
        return '<path data-part="fiber" class="fiber" d="' + fb.d + '" data-flat="' + fb.flat +
          '" data-fx="' + f1(fb.fx) + '" data-fy="' + f1(fb.fy) + '" data-fr="' + f1(fb.fr) + '"/>';
      }).join('') + '</g>' +
      '<g data-part="plates">' + platesMarkup + '</g>' +
      '<g data-part="cracks">' + cracks.map(function (cd) {
        return '<path data-part="crack" class="ln ln-2 c-ink" d="' + cd + '" pathLength="100"/>';
      }).join('') + '</g>';
    return { markup: markup, platesMarkup: platesMarkup, sheetMarkup: sheetMarkup };
  };
})();
