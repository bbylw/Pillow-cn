"""为重构后的 Pillow-cn 站点生成全部真实 Pillow 13.0.0 派生资产。

产出：
1. public/hero/
   - optics-base.jpg      原图（960x720）
   - optics-edges.jpg     ImageFilter.FIND_EDGES + 对比增强（光学边缘卷积模式）
   - optics-channels.jpg  Image.split() R/B 偏移后 Image.merge()（RGB 分色色散模式）
   - optics-quantize.jpg  quantize(colors=16, MEDIANCUT)（16 色中位切分量化模式）
2. public/samples/
   - studio-optics.jpg / film-cartridges.jpg / moss-floor.jpg / lichens.jpg（暗房样图）
3. public/resampling/
   - nearest.png / bilinear.png / bicubic.png / lanczos.png / mks2013.png / mks2021.png
     从胶卷高细节条形码区域缩小后再以 NEAREST 无损放大 6x，真实展示 6 种重采样核差异。
4. src/assets/ops/
   - lazy-open.jpg / filters.jpg / color-cms.jpg / typography.jpg / sequences.jpg / interop.jpg
5. src/assets/crt-shot.jpg  历史沿革配图（Olivetti M200 CRT 显示器）

运行：python3 scripts/build_assets.py
"""

from __future__ import annotations

from pathlib import Path
from PIL import (
    Image,
    ImageChops,
    ImageDraw,
    ImageEnhance,
    ImageFilter,
    ImageFont,
    ImageOps,
)

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
BRAND = ASSETS / "brand"

HERO_OUT = ROOT / "public" / "hero"
SAMPLES_OUT = ROOT / "public" / "samples"
RESAMPLE_OUT = ROOT / "public" / "resampling"
OPS_OUT = ROOT / "src" / "assets" / "ops"
PHOTO_OUT = ROOT / "src" / "assets"

SRC = {
    "optics": ASSETS / "studio-optics.jpg",
    "film": ASSETS / "used-135-film-cartridges.jpg",
    "moss": ASSETS / "moss-and-forest-floor-54896355461.jpg",
    "lichens": ASSETS / "mosses-lichens-and-grasses-sparkle-on-the.png",
    "crt": ASSETS / "olivetti-m200-computer-valorosoit-collection-crt-monitor.jpg",
}

FONT_PATH = BRAND / "StackSansHeadline-300.ttf"


def log(msg: str) -> None:
    print(f"  {msg}")


def cover_crop(
    im: Image.Image,
    width: int,
    height: int,
    focus: tuple[float, float] = (0.5, 0.5),
    zoom: float = 1.0,
) -> Image.Image:
    """按目标宽高比和焦点位置做 cover 裁剪并用 MKS2021（如可用）或 LANCZOS 缩放。"""
    im = im.convert("RGB")
    sw, sh = im.size
    target_ratio = width / height
    src_ratio = sw / sh

    if src_ratio > target_ratio:
        crop_h = sh / zoom
        crop_w = crop_h * target_ratio
    else:
        crop_w = sw / zoom
        crop_h = crop_w / target_ratio

    cx, cy = sw * focus[0], sh * focus[1]
    left = max(0.0, min(sw - crop_w, cx - crop_w / 2))
    top = max(0.0, min(sh - crop_h, cy - crop_h / 2))
    cropped = im.crop((round(left), round(top), round(left + crop_w), round(top + crop_h)))
    resample = getattr(Image.Resampling, "MKS2021", Image.Resampling.LANCZOS)
    return cropped.resize((width, height), resample)


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if FONT_PATH.exists():
        return ImageFont.truetype(FONT_PATH, size)
    return ImageFont.load_default()


def build_hero() -> None:
    HERO_OUT.mkdir(parents=True, exist_ok=True)
    base = cover_crop(Image.open(SRC["optics"]), 960, 720, focus=(0.5, 0.5))
    base.save(HERO_OUT / "optics-base.jpg", "JPEG", quality=88, optimize=True, progressive=True)
    log("hero/optics-base.jpg 960x720")

    # 边缘卷积：转为深墨底 + 鲜明钴蓝/金黄高光线条，便于光学镜片清晰透视
    gray = ImageOps.grayscale(base)
    edges = gray.filter(ImageFilter.FIND_EDGES)
    edges = ImageEnhance.Contrast(edges).enhance(2.8)
    edges = ImageEnhance.Brightness(edges).enhance(1.35)
    # 映射到光学暗房色板（#111315 -> #F4F0E8，保留锐利蓝白轮廓感）
    r_lut = [round(17 + (v / 255) * 218) for v in range(256)]
    g_lut = [round(19 + (v / 255) * 226) for v in range(256)]
    b_lut = [round(21 + (v / 255) * 234) for v in range(256)]
    edges_rgb = Image.merge(
        "RGB",
        (
            edges.point(r_lut),
            edges.point(g_lut),
            edges.point(b_lut),
        ),
    )
    edges_rgb.save(HERO_OUT / "optics-edges.jpg", "JPEG", quality=88, optimize=True, progressive=True)
    log("hero/optics-edges.jpg 960x720")

    # RGB 分色色散：R 向左移 10px，B 向右移 10px
    r, g, b = base.split()
    r_shift = ImageChops.offset(r, -10, 0)
    b_shift = ImageChops.offset(b, 10, 0)
    # 边角用原通道补齐避免 wrap-around 伪影
    r_shift.paste(r.crop((0, 0, 10, 720)), (950, 0))
    b_shift.paste(b.crop((950, 0, 960, 720)), (0, 0))
    channels = Image.merge("RGB", (r_shift, g, b_shift))
    channels = ImageEnhance.Contrast(channels).enhance(1.12)
    channels = ImageEnhance.Color(channels).enhance(1.25)
    channels.save(HERO_OUT / "optics-channels.jpg", "JPEG", quality=88, optimize=True, progressive=True)
    log("hero/optics-channels.jpg 960x720")

    # 16 色中位切分量化
    quant = base.quantize(colors=16, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    quant.convert("RGB").save(
        HERO_OUT / "optics-quantize.jpg", "JPEG", quality=88, optimize=True, progressive=True
    )
    log("hero/optics-quantize.jpg 960x720")


def build_samples() -> None:
    SAMPLES_OUT.mkdir(parents=True, exist_ok=True)
    plan = [
        ("studio-optics.jpg", SRC["optics"], (0.5, 0.5), 1.0),
        ("film-cartridges.jpg", SRC["film"], (0.5, 0.5), 1.0),
        ("moss-floor.jpg", SRC["moss"], (0.5, 0.55), 1.0),
        ("lichens.jpg", SRC["lichens"], (0.5, 0.5), 1.0),
    ]
    for filename, src_path, focus, zoom in plan:
        out = cover_crop(Image.open(src_path), 960, 720, focus=focus, zoom=zoom)
        out.save(SAMPLES_OUT / filename, "JPEG", quality=86, optimize=True, progressive=True)
        log(f"samples/{filename} 960x720")


def build_resampling() -> None:
    """使用真实 Pillow 13.0.0 重采样核输出 600% 像素级对比图。"""
    RESAMPLE_OUT.mkdir(parents=True, exist_ok=True)
    src = Image.open(SRC["film"]).convert("RGB")
    sw, sh = src.size
    # 选取富有细小文字与条形码的区域（靠近中央偏左 Kodak / 200 / 36exp / 条码）
    crop_w, crop_h = 384, 288
    cx, cy = int(sw * 0.42), int(sh * 0.46)
    left = max(0, min(sw - crop_w, cx - crop_w // 2))
    top = max(0, min(sh - crop_h, cy - crop_h // 2))
    roi = src.crop((left, top, left + crop_w, top + crop_h))

    small_w, small_h = 106, 80
    scale = 6  # -> 636x480

    kernels = [
        ("nearest", Image.Resampling.NEAREST),
        ("bilinear", Image.Resampling.BILINEAR),
        ("bicubic", Image.Resampling.BICUBIC),
        ("lanczos", Image.Resampling.LANCZOS),
        ("mks2013", Image.Resampling.MKS2013),
        ("mks2021", Image.Resampling.MKS2021),
    ]

    for slug, method in kernels:
        tiny = roi.resize((small_w, small_h), method)
        magnified = tiny.resize((small_w * scale, small_h * scale), Image.Resampling.NEAREST)
        out_path = RESAMPLE_OUT / f"{slug}.png"
        magnified.save(out_path, "PNG", optimize=True)
        log(f"resampling/{slug}.png {magnified.size[0]}x{magnified.size[1]} ({method.name})")


def build_capabilities() -> None:
    """六张 960x640 的真实 Pillow 13.0.0 能力展示图。"""
    OPS_OUT.mkdir(parents=True, exist_ok=True)
    optics = Image.open(SRC["optics"]).convert("RGB")
    film = Image.open(SRC["film"]).convert("RGB")
    moss = Image.open(SRC["moss"]).convert("RGB")
    lichens = Image.open(SRC["lichens"]).convert("RGB")

    # 1. 惰性解码与批量归档：精裁三棱镜静物，叠放极简 EXIF 角标感边框
    lazy_open = cover_crop(optics, 960, 640, focus=(0.5, 0.52))
    lazy_open.save(OPS_OUT / "lazy-open.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/lazy-open.jpg")

    # 2. 卷积滤镜与像素运算：左半高斯模糊，右半 UnsharpMask 锐化，中间细白分割线
    filt_base = cover_crop(film, 960, 640, focus=(0.52, 0.48), zoom=1.18)
    left_blur = filt_base.crop((0, 0, 480, 640)).filter(ImageFilter.GaussianBlur(7))
    right_sharp = filt_base.crop((480, 0, 960, 640)).filter(
        ImageFilter.UnsharpMask(radius=2.5, percent=210, threshold=2)
    )
    filt_out = Image.new("RGB", (960, 640))
    filt_out.paste(left_blur, (0, 0))
    filt_out.paste(right_sharp, (480, 0))
    d = ImageDraw.Draw(filt_out)
    d.line([(480, 0), (480, 640)], fill=(247, 245, 240), width=4)
    filt_out.save(OPS_OUT / "filters.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/filters.jpg")

    # 3. 色彩空间与 ICC：四条垂直分带（RGB 原色 / L 灰度 / 反相 / 高饱和增强）
    cms_base = cover_crop(moss, 960, 640, focus=(0.5, 0.58), zoom=1.08)
    cms_out = Image.new("RGB", (960, 640))
    strips = [
        cms_base.crop((0, 0, 240, 640)),
        ImageOps.grayscale(cms_base.crop((240, 0, 480, 640))).convert("RGB"),
        ImageOps.invert(cms_base.crop((480, 0, 720, 640))),
        ImageEnhance.Color(ImageEnhance.Contrast(cms_base.crop((720, 0, 960, 640))).enhance(1.25)).enhance(1.85),
    ]
    for idx, strip in enumerate(strips):
        cms_out.paste(strip, (idx * 240, 0))
    cd = ImageDraw.Draw(cms_out)
    for x in (240, 480, 720):
        cd.line([(x, 0), (x, 640)], fill=(247, 245, 240), width=3)
    cms_out.save(OPS_OUT / "color-cms.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/color-cms.jpg")

    # 4. 抗锯齿绘图与排版标注：用 ImageDraw + ImageFont 真正绘制测量框与像素坐标
    typo_base = cover_crop(optics, 960, 640, focus=(0.68, 0.45), zoom=1.22)
    typo_overlay = Image.new("RGBA", (960, 640), (0, 0, 0, 0))
    td = ImageDraw.Draw(typo_overlay)
    # 标尺框与取景角标
    box = (118, 92, 842, 548)
    td.rectangle(box, outline=(29, 95, 167, 215), width=3)
    # 四角加强
    corner = 28
    for (cx, cy, dx, dy) in [
        (box[0], box[1], 1, 1),
        (box[2], box[1], -1, 1),
        (box[0], box[3], 1, -1),
        (box[2], box[3], -1, -1),
    ]:
        td.line([(cx, cy), (cx + dx * corner, cy)], fill=(217, 70, 38, 255), width=5)
        td.line([(cx, cy), (cx, cy + dy * corner)], fill=(217, 70, 38, 255), width=5)
    # 黄金参考十字线
    td.line([(480, 92), (480, 548)], fill=(21, 22, 24, 90), width=2)
    td.line([(118, 320), (842, 320)], fill=(21, 22, 24, 90), width=2)
    td.ellipse((464, 304, 496, 336), outline=(217, 70, 38, 245), width=3)
    # 实测文字标签（Pillow ImageFont）
    f_label = load_font(26)
    f_small = load_font(20)
    txt1 = "ImageDraw · (724 × 456)"
    b1 = td.textbbox((0, 0), txt1, font=f_small)
    w1, h1 = b1[2] - b1[0], b1[3] - b1[1]
    td.rectangle((118, 52, 118 + w1 + 28, 92), fill=(21, 22, 24, 232))
    td.text((132, 72 - h1 // 2 - b1[1]), txt1, fill=(247, 245, 240, 255), font=f_small)
    txt2 = "PIL 13.0 · FreeType2"
    b2 = td.textbbox((0, 0), txt2, font=f_label)
    w2, h2 = b2[2] - b2[0], b2[3] - b2[1]
    td.rectangle((146, 480, 146 + w2 + 36, 528), fill=(29, 95, 167, 238))
    td.text((164, 504 - h2 // 2 - b2[1]), txt2, fill=(255, 255, 255, 255), font=f_label)
    typo_out = Image.alpha_composite(typo_base.convert("RGBA"), typo_overlay).convert("RGB")
    typo_out.save(OPS_OUT / "typography.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/typography.jpg")

    # 5. 多帧序列：暗房底片式三帧色调演进条（AVIF/WebP/GIF/TIFF）
    seq_canvas = Image.new("RGB", (960, 640), (17, 19, 21))
    sd = ImageDraw.Draw(seq_canvas)
    frame_w, frame_h = 282, 468
    start_x = 39
    gap = 18
    top_y = 86
    # 胶片齿孔装饰
    for px in range(28, 940, 36):
        sd.rounded_rectangle((px, 28, px + 18, 52), radius=4, fill=(44, 49, 58))
        sd.rounded_rectangle((px, 588, px + 18, 612), radius=4, fill=(44, 49, 58))
    f1 = cover_crop(lichens, frame_w, frame_h, focus=(0.45, 0.5), zoom=1.1)
    f2 = ImageEnhance.Color(cover_crop(lichens, frame_w, frame_h, focus=(0.55, 0.5), zoom=1.22)).enhance(0.45)
    f3 = ImageOps.posterize(cover_crop(lichens, frame_w, frame_h, focus=(0.5, 0.42), zoom=1.35), 3)
    for i, fr in enumerate((f1, f2, f3)):
        seq_canvas.paste(fr, (start_x + i * (frame_w + gap), top_y))
        sd.rectangle(
            (start_x + i * (frame_w + gap), top_y, start_x + i * (frame_w + gap) + frame_w, top_y + frame_h),
            outline=(70, 76, 86),
            width=2,
        )
    seq_canvas.save(OPS_OUT / "sequences.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/sequences.jpg")

    # 6. 零拷贝互操作与并发：降采样像素矩阵块化 + 对比增强（右半）
    inter_base = cover_crop(film, 960, 640, focus=(0.35, 0.62), zoom=1.25)
    small_grid = inter_base.resize((48, 32), Image.Resampling.BILINEAR).resize((960, 640), Image.Resampling.NEAREST)
    inter_out = Image.new("RGB", (960, 640))
    inter_out.paste(inter_base.crop((0, 0, 480, 640)), (0, 0))
    inter_out.paste(small_grid.crop((480, 0, 960, 640)), (480, 0))
    idraw = ImageDraw.Draw(inter_out)
    for gx in range(480, 960, 20):
        idraw.line([(gx, 0), (gx, 640)], fill=(17, 19, 21), width=1)
    for gy in range(0, 640, 20):
        idraw.line([(480, gy), (960, gy)], fill=(17, 19, 21), width=1)
    idraw.line([(480, 0), (480, 640)], fill=(217, 70, 38), width=4)
    inter_out.save(OPS_OUT / "interop.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("ops/interop.jpg")


def build_crt_photo() -> None:
    PHOTO_OUT.mkdir(parents=True, exist_ok=True)
    crt = cover_crop(Image.open(SRC["crt"]), 960, 720, focus=(0.50, 0.48), zoom=1.08)
    crt.save(PHOTO_OUT / "crt-shot.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    log("src/assets/crt-shot.jpg 960x720")


if __name__ == "__main__":
    print(f"使用 Pillow 生成站点资产 (Pillow {Image.__version__})")
    print("1/5 Hero 光学取景层")
    build_hero()
    print("2/5 暗房演练场样图")
    build_samples()
    print("3/5 重采样核微观对比图 (含 MKS2013 / MKS2021)")
    build_resampling()
    print("4/5 六大核心能力展示图")
    build_capabilities()
    print("5/5 历史沿革配图")
    build_crt_photo()
    print("全部完成")
