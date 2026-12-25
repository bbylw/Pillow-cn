"""生成分享卡片 public/og.jpg (1200x630)。

设计沿用「分光工坊 · Chromatic Optics Atelier」视觉系统：
- 温暖博物馆档案纸底 (#F7F5F0)
- 顶部 8px 四色光学校准条（晴空钴蓝 / 森绿 / 金盏 / 朱砂红）
- 左侧 Pillow 官方标识轮廓遮罩裁切 studio-optics.jpg
- 右侧字标 Pillow 与 v13.0.0 版本标示

运行：python3 scripts/make_og.py
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og.jpg"

W, H = 1200, 630
BG = (0xF7, 0xF5, 0xF0)       # 档案纸底
INK = (0x15, 0x16, 0x18)      # 主墨黑
BLUE = (0x1D, 0x5F, 0xA7)     # 晴空钴蓝
MUTED = (0x4B, 0x50, 0x58)    # 次级灰墨

STRIP_COLORS = [
    (0x1D, 0x5F, 0xA7),  # 钴蓝
    (0x1B, 0x7E, 0x4E),  # 森绿
    (0xB5, 0x7D, 0x00),  # 金盏
    (0xD9, 0x46, 0x26),  # 朱砂红
]

PHOTO = ROOT / "assets" / "studio-optics.jpg"
LOGO = ROOT / "assets" / "brand" / "pillow-logo-248x250.png"
FONT = ROOT / "assets" / "brand" / "StackSansHeadline-300.ttf"


def main() -> None:
    card = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(card)

    # 顶部 8px 四色校准条
    seg_w = W // len(STRIP_COLORS)
    for idx, color in enumerate(STRIP_COLORS):
        x0 = idx * seg_w
        x1 = W if idx == len(STRIP_COLORS) - 1 else (idx + 1) * seg_w
        draw.rectangle((x0, 0, x1, 8), fill=color)

    # 左侧：官方轮廓 alpha 遮罩裁切光学棱镜静物
    logo = Image.open(LOGO).convert("RGBA")
    lw, lh = logo.size
    motif_h = 468
    motif_w = round(motif_h * lw / lh)
    alpha = logo.getchannel("A").resize((motif_w, motif_h), Image.Resampling.LANCZOS)

    photo = Image.open(PHOTO).convert("RGB")
    pw, ph = photo.size
    scale = max(motif_w / pw, motif_h / ph)
    bw, bh = round(pw * scale), round(ph * scale)
    photo = photo.resize((bw, bh), getattr(Image.Resampling, "MKS2021", Image.Resampling.LANCZOS))
    left = (bw - motif_w) // 2
    top = (bh - motif_h) // 2
    photo = photo.crop((left, top, left + motif_w, top + motif_h))

    masked = Image.new("RGBA", (motif_w, motif_h), (0, 0, 0, 0))
    masked.paste(photo, (0, 0))
    masked.putalpha(alpha)

    card.paste(masked, (72, (H - motif_h) // 2 + 4), masked)

    # 右侧：字标 + 版本号 + 简短英文副标
    f_title = ImageFont.truetype(FONT, 138)
    f_badge = ImageFont.truetype(FONT, 30)
    f_sub = ImageFont.truetype(FONT, 34)

    tx = 606
    badge_txt = "v13.0.0"
    bb = draw.textbbox((0, 0), badge_txt, font=f_badge)
    bw_txt, bh_txt = bb[2] - bb[0], bb[3] - bb[1]
    draw.rectangle((tx, 176, tx + bw_txt + 40, 226), fill=BLUE)
    draw.text((tx + 20, 201 - bh_txt // 2 - bb[1]), badge_txt, fill=(255, 255, 255), font=f_badge)
    draw.text((tx, 240), "Pillow", fill=INK, font=f_title)
    draw.text((tx, 408), "Python Imaging Library", fill=MUTED, font=f_sub)
    draw.line((tx, 470, W - 72, 470), fill=(0xD8, 0xD2, 0xC4), width=2)
    draw.text((tx, 492), "pillow.ndjp.net", fill=BLUE, font=f_badge)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    card.save(OUT, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"-> {OUT.relative_to(ROOT)} {card.size[0]}x{card.size[1]} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
