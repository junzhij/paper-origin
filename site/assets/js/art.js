/* =========================================================================
   art.js — 需要“画”的 SVG（S 类）
   ⚠ 当前全部是【占位图形】：代码手写的简单几何，只为让动画先跑起来。
   S05 材料六态、S06 卡面纹样、S07 原料图标、S08 经验图标已改用 AI 插画（site/assets/img/*.webp），不在这里。
   正式版：依据《参考图片清单.md》的授权照片描摹后，替换对应条目的字符串。

   约定（和《SVG需求清单.md》一致）：
   - 每个条目是 <svg> 内部的标记；外层 viewBox 由页面决定（见各条注释）
   - 会动的部件用 data-part="…"（不用 id：同一图形可能在页面上出现两次）
   - 旋转/缩放中心写在 data-origin="x y"（SVG 用户坐标）
   - 描线用 class="ln"（currentColor 描边），填色用 class="f-bark / f-wet / f-paper / f-ink"
   - 要“画出来”的路径带 pathLength="100"
   ========================================================================= */
window.ART = {

  /* ---------- S03 纸浆槽剖面 · viewBox 0 0 900 520 ---------- */
  vat:
    '<path class="ln ln-3" d="M70 150 V470 Q70 490 90 490 H810 Q830 490 830 470 V150" pathLength="100"/>' +
    '<path class="f-wet op-15" d="M70 205 H830 V470 Q830 490 810 490 H90 Q70 490 70 470 Z"/>',

  /* ---------- S02a 纸帘 / 帘床 侧视 · 本地坐标，原点在帘床中心，宽 220 ---------- */
  'mould-side':
    '<g data-part="frame"><rect class="ln ln-3 f-paper" x="-110" y="-9" width="220" height="18" rx="3"/></g>' +
    '<path data-part="screen" class="ln" d="M-104 0 Q0 5 104 0"/>' +
    '<path data-part="pulp" class="f-wet" d="M-100 -9 H100 V-9 H-100 Z"/>' +
    '<g data-part="drip">' +
      '<circle class="f-wet" cx="-70" cy="16" r="3"/><circle class="f-wet" cx="-30" cy="18" r="2.5"/>' +
      '<circle class="f-wet" cx="10" cy="16" r="3"/><circle class="f-wet" cx="50" cy="19" r="2.5"/>' +
      '<circle class="f-wet" cx="85" cy="16" r="3"/><circle class="f-wet" cx="-95" cy="18" r="2"/>' +
    '</g>' +
    '<rect data-part="grip" class="grip" x="-130" y="-40" width="260" height="80" rx="12"/>',

  /* ---------- S02b 纸帘 / 帘床 俯视 · viewBox 0 0 160 120 ---------- */
  'mould-top':
    '<rect class="ln ln-3" x="10" y="10" width="140" height="100" rx="4"/>' +
    '<path class="ln ln-1" d="M14 22 H146 M14 30 H146 M14 38 H146 M14 46 H146 M14 54 H146 M14 62 H146 M14 70 H146 M14 78 H146 M14 86 H146 M14 94 H146"/>' +
    '<path class="ln ln-2" d="M50 12 V108 M80 12 V108 M110 12 V108"/>',

  /* ---------- S04 六步工序示意图 · viewBox 0 0 160 160（占位，待照片描摹） ---------- */
  p1:
    '<path class="ln ln-4" d="M18 130 C 60 118, 100 100, 142 62" pathLength="100"/>' +
    '<path class="ln" d="M120 76 l14 -18 M96 94 l10 -20" pathLength="100"/>' +
    '<g data-part="strip" data-origin="62 116"><path class="ln f-bark" d="M62 116 C 72 128, 76 140, 70 152 L 60 150 C 64 138, 60 128, 54 120 Z" pathLength="100"/></g>',
  p2:
    '<path class="ln ln-3" d="M30 82 H130 V122 Q130 142 110 142 H50 Q30 142 30 122 Z" pathLength="100"/>' +
    '<path class="ln ln-3" d="M22 82 H138" pathLength="100"/>' +
    '<g data-part="steam">' +
      '<path class="ln" d="M56 72 C 44 60, 66 52, 54 36" pathLength="100"/>' +
      '<path class="ln" d="M80 72 C 68 58, 92 50, 80 30" pathLength="100"/>' +
      '<path class="ln" d="M104 72 C 92 60, 114 52, 102 36" pathLength="100"/>' +
    '</g>' +
    '<g data-part="bubble"><circle class="ln" cx="66" cy="110" r="4"/><circle class="ln" cx="94" cy="118" r="3"/></g>',
  p3:
    '<path class="ln ln-3" d="M34 98 H126 L112 140 Q110 148 100 148 H60 Q50 148 48 140 Z" pathLength="100"/>' +
    '<g data-part="pulp" data-origin="80 104"><ellipse class="f-wet" cx="80" cy="102" rx="32" ry="7"/></g>' +
    '<g data-part="pestle"><path class="ln ln-4" d="M80 14 V84" pathLength="100"/><rect class="ln ln-3 f-paper" x="68" y="78" width="24" height="16" rx="6"/></g>',
  p4:
    '<path class="ln ln-3" d="M18 92 V142 H142 V92" pathLength="100"/>' +
    '<path class="ln" d="M18 100 Q50 96 80 100 T142 100" pathLength="100"/>' +
    '<g data-part="mould"><rect class="ln ln-3 f-paper" x="46" y="58" width="68" height="9" rx="2"/></g>' +
    '<g data-part="drip"><circle class="f-wet" cx="60" cy="76" r="2.5"/><circle class="f-wet" cx="80" cy="79" r="2"/><circle class="f-wet" cx="100" cy="76" r="2.5"/></g>',
  p5:
    '<path class="ln ln-3" d="M26 146 V40 M134 146 V40 M18 146 H142" pathLength="100"/>' +
    '<g data-part="stack" data-origin="80 140"><rect class="ln f-wet op-50" x="40" y="96" width="80" height="44" rx="2"/>' +
      '<path class="ln ln-1" d="M40 107 H120 M40 118 H120 M40 129 H120"/></g>' +
    '<g data-part="plate"><rect class="ln ln-3 f-paper" x="32" y="84" width="96" height="10" rx="2"/><path class="ln ln-3" d="M80 84 V48 M60 48 H100"/></g>' +
    '<g data-part="water"><circle class="f-wet" cx="36" cy="138" r="3"/><circle class="f-wet" cx="124" cy="138" r="3"/></g>',
  p6:
    '<rect class="ln ln-3" x="26" y="18" width="104" height="128" rx="4" pathLength="100"/>' +
    '<g data-part="sheet"><rect class="ln f-paper" x="40" y="34" width="76" height="96" rx="1"/></g>' +
    '<g data-part="brush"><path class="ln ln-4" d="M40 60 L 18 36" /><rect class="ln ln-3 f-bark" x="32" y="56" width="14" height="40" rx="3"/></g>' +
    '<g data-part="heat"><path class="ln" d="M142 120 c 6 -8 -6 -16 0 -24 s -6 -16 0 -24 s -6 -16 0 -24" pathLength="100"/></g>',

  /* ---------- S08 仪表（不标数值）· viewBox 0 0 160 160 ---------- */
  dial:
    '<path class="ln ln-3" d="M30 110 A 56 56 0 1 1 130 110" pathLength="100"/>' +
    '<path class="ln ln-2" d="M40 98 l8 -4 M52 68 l8 3 M80 50 v9 M108 68 l-8 3 M120 98 l-8 -4"/>' +
    '<g data-part="needle" data-origin="80 104"><path class="ln ln-3" d="M80 104 L 80 60"/><circle class="f-ink c-fill" cx="80" cy="104" r="6"/></g>',

  /* ---------- S09 用途图标 · viewBox 0 0 160 160 ---------- */
  u1: '<path class="ln ln-3" d="M120 24 L 70 96" pathLength="100"/><path class="ln f-ink c-fill" d="M70 96 C 60 108, 56 118, 62 124 C 70 122, 78 114, 80 104 Z"/><path data-part="stroke" class="ln ln-4 c-bark" d="M30 138 C 60 128, 100 142, 136 130" pathLength="100"/>',
  u2: '<rect class="ln ln-3" x="44" y="24" width="80" height="112" rx="2" pathLength="100"/><path data-part="stitch" class="ln ln-2 c-bark" d="M56 30 V130" stroke-dasharray="6 6" pathLength="100"/><path class="ln" d="M70 60 H110 M70 76 H110 M70 92 H100"/>',
  u3: '<path class="ln ln-3" d="M30 60 L 80 40 L 130 60 L 130 116 L 80 136 L 30 116 Z M30 60 L 80 80 L 130 60 M80 80 V136" pathLength="100"/><path data-part="string" class="ln ln-2 c-bark" d="M55 50 L 105 70 M105 50 L 55 70" pathLength="100"/>',
  u4: '<rect class="ln ln-3" x="26" y="30" width="96" height="110" rx="2" pathLength="100"/><path class="ln" d="M40 54 H108 M40 70 H108 M40 118 H108"/><path data-part="hole" class="ln ln-1" d="M60 86 l 12 -4 l 10 6 l -6 10 l -14 2 z"/><g data-part="patch"><path class="f-rice ln ln-1" d="M120 70 l 14 -4 l 10 7 l -6 11 l -15 2 z"/></g><path data-part="tweezers" class="ln ln-2" d="M150 40 L 138 72 M156 44 L 140 74"/>',

  /* ---------- S10 绳结 · viewBox 0 0 200 120；两端锚点 y=60 ---------- */
  knot:
    '<g data-part="in" class="ln ln-1"><path d="M0 52 C 30 54, 50 56, 74 60"/><path d="M0 56 C 30 58, 50 58, 74 60"/><path d="M0 60 C 30 60, 50 60, 74 60"/><path d="M0 64 C 30 62, 50 62, 74 60"/><path d="M0 68 C 30 66, 50 64, 74 60"/></g>' +
    '<path data-part="loop" class="ln ln-3" d="M74 60 C 90 30, 120 30, 116 56 C 112 80, 84 82, 88 60 C 92 40, 116 46, 126 60" pathLength="100"/>' +
    '<path data-part="out" class="ln ln-4" d="M126 60 C 150 60, 175 60, 200 60" pathLength="100"/>',

  /* ---------- S11 小作坊 · viewBox 0 0 64 64 ---------- */
  mill: '<path class="ln ln-3" d="M8 56 V30 L 24 18 L 40 30 V56 Z M40 56 V36 H56 V56 M46 36 V12 H52 V36 M4 56 H60"/>',

  /* ---------- S12 印章（占位：不含文字，正式版用手写或已授权字体转曲） · viewBox 0 0 120 120 ---------- */
  seal:
    '<g filter="url(#seal-ink)"><rect data-part="border" class="f-bark" x="6" y="6" width="108" height="108" rx="6"/>' +
    '<g data-part="glyph" class="f-paper"><rect x="24" y="24" width="30" height="8"/><rect x="35" y="24" width="8" height="72"/><rect x="24" y="58" width="30" height="8"/>' +
    '<rect x="66" y="24" width="30" height="8"/><rect x="66" y="24" width="8" height="72"/><rect x="88" y="24" width="8" height="72"/><rect x="66" y="58" width="30" height="8"/><rect x="66" y="88" width="30" height="8"/></g></g>',
};
