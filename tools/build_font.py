"""把整套中文字体裁成"本站用到的字"，输出 woff2。改了文案后重跑一次。

用法：python3 -I tools/build_font.py <原字体.ttf> <输出.woff2> [子集内部名] [用字文件]
  给了"用字文件"就只收文件里的字（行书只用在几处，不必收全站的字）。

授权说明（IPA Font License 1.0）：子集属于"派生程序"，
不能沿用原字体名 → 这里把内部名改成 "Longyou Serif Subset"，版权与授权条目原样保留。
"""
import io
import os
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

SRC, OUT = sys.argv[1], sys.argv[2]
NEW = sys.argv[3] if len(sys.argv) > 3 else 'Longyou Serif Subset'   # 子集的内部名（不能用原名）
ROOT = os.path.join(os.path.dirname(__file__), '..', 'site')
FILES = ['index.html', 'assets/js/data.js', 'assets/js/sections.js', 'assets/js/core.js']

# 1. 收集用字：页面与脚本里出现的所有字符 + 常用中文标点、数字、拉丁字母
text = ''
if len(sys.argv) > 4:
    text = open(sys.argv[4], encoding='utf-8').read()
else:
    for f in FILES:
        text += open(os.path.join(ROOT, f), encoding='utf-8').read()
text = re.sub(r'\s', '', text)
extra = '，。、；：？！“”‘’（）——……·—'
if len(sys.argv) <= 4:
    extra += '０１２３４５６７８９《》〈〉【】〔〕・–-~～%％+＋/×→←↓↑↻⟷' + ''.join(chr(c) for c in range(0x20, 0x7F))
chars = sorted(set(text + extra))
print('用字数：', len(chars), '（其中汉字', sum(1 for c in chars if '一' <= c <= '鿿'), '个）')

# 2. 子集化
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']          # 保留标点挤压、竖排等排版特性
opts.name_IDs = ['*']
opts.name_languages = ['*']
opts.notdef_outline = True
opts.drop_tables += ['DSIG']
font = subset.load_font(SRC, opts)
sub = subset.Subsetter(opts)
sub.populate(text=''.join(chars))
sub.subset(font)

# 3. 改内部名称（IPA 授权要求派生字体不用原名），保留 0 版权 / 13 授权 / 14 授权网址
for rec in font['name'].names:
    if rec.nameID in (1, 16):
        rec.string = NEW
    elif rec.nameID == 4:
        rec.string = NEW + ' Regular'
    elif rec.nameID == 6:
        rec.string = NEW.replace(' ', '') + '-Regular'
    elif rec.nameID == 3:
        rec.string = NEW.replace(' ', '') + '-Regular;subset of ' + TTFont(SRC, lazy=True)['name'].getDebugName(4)

subset.save_font(font, OUT, opts)
print('输出：', OUT, os.path.getsize(OUT) // 1024, 'KB')

# 4. 自检：页面里的汉字是否都在子集里
cmap = TTFont(OUT).getBestCmap()
missing = [c for c in chars if '一' <= c <= '鿿' and ord(c) not in cmap]
print('缺字：', ''.join(missing) if missing else '无')
