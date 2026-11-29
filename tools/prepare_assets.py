"""把 AI 生成的 A 类原图处理成网页用的 WebP。

用法：python3 -I tools/prepare_assets.py <原图目录> <输出目录>
  原图目录：素材/A成品原图（zip 里 site/assets/img 下的 PNG）
  输出目录：site/assets/img

做的事：
  1. 去掉图标/纹样四周的半透明“方框残影”（alpha ≤ 40 的像素清零，其余线性拉回 0–255）
  2. exp1 右侧手腕被裁成直边 → 右端渐隐；exp2 左上角的残片 → 清掉
  3. 纹理原图是“四象限镜像”做的无缝，平铺后像蕾丝花纹 → 只取左上原始象限，
     用错位混合重新做无缝
  4. 纸纹做成“只有明暗偏差”的半透明叠层，叠在任何底色上都不改变页面颜色
  5. 统一缩到网页实际需要的尺寸，导出 WebP
"""
import os
import sys

import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def load(name):
    return Image.open(os.path.join(SRC, name))


def save(im, name, q=82):
    im.save(os.path.join(OUT, name), 'WEBP', quality=q, method=6)
    print(f'{name:22s} {im.size[0]}x{im.size[1]}  {os.path.getsize(os.path.join(OUT, name)) // 1024} KB')


def dehalo(im, cut=40):
    a = np.asarray(im.getchannel('A')).astype(np.float32)
    a = np.clip((a - cut) * 255.0 / (255 - cut), 0, 255).astype(np.uint8)
    out = im.copy()
    out.putalpha(Image.fromarray(a))
    return out


def fit(im, w, h):
    return im.resize((w, h), Image.LANCZOS)


def content_box(im, thr=16):
    a = np.asarray(im.getchannel('A'))
    ys, xs = np.nonzero(a > thr)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def crop_to(im, box, aspect, pad=0.06):
    """按内容框裁切：四周留 pad，再补成指定宽高比（透明补边），主体居中。"""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    p = pad * max(w, h)
    w, h = w + 2 * p, h + 2 * p
    if w / h < aspect:
        w = h * aspect
    else:
        h = w / aspect
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box = (round(cx - w / 2), round(cy - h / 2), round(cx + w / 2), round(cy + h / 2))
    out = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
    out.paste(im.crop((max(box[0], 0), max(box[1], 0), min(box[2], im.width), min(box[3], im.height))),
              (max(-box[0], 0), max(-box[1], 0)))
    return out


def seamless(q):
    """q: HxWxC 数组（正方形）。错位半格后，用中心高、四边低的权重混合，接缝落在中心被原图盖住。"""
    n = q.shape[0]
    r = np.roll(np.roll(q, n // 2, 0), n // 2, 1)
    t = np.linspace(0, 1, n)
    w1 = np.clip(np.minimum(t, 1 - t) / 0.25, 0, 1)          # 离边 1/4 以内渐变
    w1 = w1 * w1 * (3 - 2 * w1)                               # smoothstep
    m = np.outer(w1, w1)[..., None]
    return (q * m + r * (1 - m)).astype(np.float32)


# ---------- 1. S05 材料六态：六张用同一个裁切框（取并集），叠放切换时不跳；4:3 对应 viewBox 400×300 ----------
ms = [load(f'm{i}.png').convert('RGBA') for i in range(1, 7)]
boxes = [content_box(m) for m in ms]
union = [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]
for i, m in enumerate(ms, 1):
    save(fit(crop_to(m, union, 4 / 3, pad=0.04), 960, 720), f'm{i}.webp')

# ---------- 2. S06 卡面纹样 ----------
for k in ('lyp', 'xz', 'zz'):
    im = dehalo(load(f'card-{k}.png').convert('RGBA'))
    if k == 'zz':   # 竹竿底端被画框切成水平直边：底部 110px 渐隐
        a = np.asarray(im.getchannel('A')).astype(np.float32)
        y0, y1 = 705, 815
        a *= np.clip((y1 - np.arange(a.shape[0])) / (y1 - y0), 0, 1)[:, None]
        im.putalpha(Image.fromarray(a.astype(np.uint8)))
    save(fit(crop_to(im, content_box(im), 3 / 2, pad=0.05), 900, 600), f'card-{k}.webp')

# ---------- 3. S07 原料图标：每种只用一张（两版形状不一致，不做悬停切换） ----------
for src, dst in (('q-bark-detail.png', 'q-bark.webp'), ('q-bamboo-detail.png', 'q-bamboo.webp'),
                 ('q-hemp.png', 'q-hemp.webp'), ('q-cotton-detail.png', 'q-cotton.webp')):
    im = dehalo(load(src).convert('RGBA'))
    save(fit(crop_to(im, content_box(im), 1, pad=0.06), 512, 512), dst)

# ---------- 4. S08 经验图标 ----------
for i in range(1, 5):
    im = dehalo(load(f'exp{i}.png').convert('RGBA'))
    a = np.asarray(im.getchannel('A')).astype(np.float32)
    if i == 1:      # 手腕被裁成竖直边：右端 120px 渐隐
        x0, x1 = 730, 850
        ramp = np.clip((x1 - np.arange(a.shape[1])) / (x1 - x0), 0, 1)
        a *= ramp[None, :]
    if i == 2:      # 左上角残片
        a[240:390, 160:215] = 0
    im.putalpha(Image.fromarray(a.astype(np.uint8)))
    save(fit(crop_to(im, content_box(im), 1, pad=0.05), 512, 512), f'exp{i}.webp')

# ---------- 5. 纹理：去镜像 + 重做无缝 ----------
def quadrant(name):
    im = np.asarray(load(name).convert('RGB')).astype(np.float32)
    h, w = im.shape[:2]
    tl = im[: h // 2, : w // 2]
    tr = im[: h // 2, w // 2:]
    mirror_err = float(np.abs(tl[:, ::-1] - tr).mean())
    print(f'{name}: 左上/右上镜像误差 {mirror_err:.2f}（≈0 说明确实是镜像拼的）')
    return tl

if os.path.exists(os.path.join(SRC, 'bark-tile-v2.webp')):
    # v2（用户重做的纹理）：左右近似对称，中轴的"脊线"很显眼 → 只取左半边；首屏按树皮条范围 slice 填充，不平铺
    v2 = load('bark-tile-v2.webp').convert('RGB')
    save(v2.crop((0, 0, v2.width // 2, v2.height)), 'bark.webp', q=82)
else:
    bark = quadrant('bark-tile.png')
    save(Image.fromarray(bark.astype(np.uint8)), 'bark.webp', q=80)

def overlay(name, strength, out_name):
    """只保留明暗偏差：暗处 = 暖棕半透明，亮处 = 暖白半透明。叠在任何底色上都不改变整体颜色。"""
    tex = seamless(quadrant(name))
    lum = tex @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    dev = lum - lum.mean()
    k = strength / max(np.percentile(np.abs(dev), 99.5), 1e-3)
    alpha = np.clip(np.abs(dev) * k, 0, 255).astype(np.uint8)
    rgb = np.where(dev[..., None] < 0, np.array([70, 52, 34], np.uint8), np.array([255, 251, 242], np.uint8)).astype(np.uint8)
    im = Image.fromarray(np.dstack([rgb, alpha]), 'RGBA')
    im.save(os.path.join(OUT, out_name), optimize=True)                      # 透明度很低，PNG 比 WebP 更干净
    print(f'{out_name:22s} {im.size[0]}x{im.size[1]}  {os.path.getsize(os.path.join(OUT, out_name)) // 1024} KB')

overlay('paper-grain.png', 14.0, 'paper-grain.png')    # 全站：最强纤维 ≈ 5% 不透明度
overlay('card-tex.png', 26.0, 'card-tex.png')          # 纸卡：略明显一点
