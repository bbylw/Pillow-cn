export interface PillowLinks {
  readonly repo: string;
  readonly docs: string;
  readonly install: string;
  readonly handbook: string;
  readonly reference: string;
  readonly releasenotes: string;
  readonly releasenotes13: string;
  readonly releases: string;
  readonly pypi: string;
  readonly contributing: string;
  readonly issues: string;
  readonly pulls: string;
  readonly contributors: string;
  readonly license: string;
  readonly security: string;
  readonly securityGuide: string;
  readonly tideliftSecurity: string;
  readonly sponsors: string;
  readonly mastodon: string;
  readonly gitter: string;
  readonly officialSite: string;
  readonly formatsDoc: string;
  readonly threadSafetyDoc: string;
}

export const PILLOW_META = {
  version: "13.0.0",
  releaseDate: "2026-10-16",
  pythonVersions: "3.11 – 3.15",
  pythonNote: "兼容 CPython、PyPy 与 PEP 703 自由线程构建",
  license: "MIT-CMU",
  stars: "14.1k+",
  dependents: "200 万+",
  packages: "3 万+",
  formatsCount: 48,
  installCmd: "python3 -m pip install --upgrade Pillow",
  links: {
    repo: "https://github.com/python-pillow/Pillow",
    docs: "https://pillow.readthedocs.io/",
    install: "https://pillow.readthedocs.io/en/stable/installation/basic-installation.html",
    handbook: "https://pillow.readthedocs.io/en/stable/handbook/index.html",
    reference: "https://pillow.readthedocs.io/en/stable/reference/index.html",
    releasenotes: "https://pillow.readthedocs.io/en/stable/releasenotes/index.html",
    releasenotes13: "https://pillow.readthedocs.io/en/stable/releasenotes/13.0.0.html",
    releases: "https://github.com/python-pillow/Pillow/releases",
    pypi: "https://pypi.org/project/pillow/",
    contributing: "https://github.com/python-pillow/Pillow/blob/main/.github/CONTRIBUTING.md",
    issues: "https://github.com/python-pillow/Pillow/issues",
    pulls: "https://github.com/python-pillow/Pillow/pulls",
    contributors: "https://github.com/python-pillow/Pillow/graphs/contributors",
    license: "https://github.com/python-pillow/Pillow/blob/main/LICENSE",
    security: "https://github.com/python-pillow/Pillow/security/advisories/new",
    securityGuide: "https://pillow.readthedocs.io/en/stable/handbook/security.html",
    tideliftSecurity: "https://tidelift.com/security",
    sponsors: "https://github.com/sponsors/python-pillow",
    mastodon: "https://fosstodon.org/@pillow",
    gitter: "https://gitter.im/python-pillow/Pillow",
    officialSite: "https://python-pillow.org",
    formatsDoc: "https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html",
    threadSafetyDoc: "https://pillow.readthedocs.io/en/stable/handbook/thread-safety.html",
  } satisfies PillowLinks,
} as const;

export interface ResamplingKernel {
  readonly id: "nearest" | "bilinear" | "bicubic" | "lanczos" | "mks2013" | "mks2021";
  readonly name: string;
  readonly api: string;
  readonly isNew?: boolean;
  readonly summary: string;
  readonly bestFor: string;
}

export const RESAMPLING_KERNELS: readonly ResamplingKernel[] = [
  {
    id: "nearest",
    name: "NEAREST",
    api: "Image.Resampling.NEAREST",
    summary: "直接取最近像素，零平滑计算，保留硬朗方块边缘。",
    bestFor: "像素艺术、二值掩码、调色板图",
  },
  {
    id: "bilinear",
    name: "BILINEAR",
    api: "Image.Resampling.BILINEAR",
    summary: "在 2×2 邻域内做线性插值，速度快，画面略微柔和。",
    bestFor: "实时预览、低开销缩放",
  },
  {
    id: "bicubic",
    name: "BICUBIC",
    api: "Image.Resampling.BICUBIC",
    summary: "在 4×4 邻域内做三次卷积插值，兼顾平滑度与锐利感。",
    bestFor: "通用缩放与照片放大",
  },
  {
    id: "lanczos",
    name: "LANCZOS",
    api: "Image.Resampling.LANCZOS",
    summary: "截断 Sinc 高质量重采样核，缩略图清晰度高但高反差边缘可能轻微振铃。",
    bestFor: "高质量摄影缩略图",
  },
  {
    id: "mks2013",
    name: "MKS2013",
    api: "Image.Resampling.MKS2013",
    isNew: true,
    summary: "Pillow 13.0 新增。Magic Kernel Sharp 2013 版，精确抑制混叠与过冲。",
    bestFor: "出版印刷、细线条图表缩放",
  },
  {
    id: "mks2021",
    name: "MKS2021",
    api: "Image.Resampling.MKS2021",
    isNew: true,
    summary: "Pillow 13.0 新增。改进型 Magic Kernel Sharp 2021，在条码、文字与自然纹理间保持极佳锐度平衡。",
    bestFor: "高锐度缩略图与 UI 资产",
  },
];

export interface ColorModeSpec {
  readonly mode: string;
  readonly title: string;
  readonly bpp: string;
  readonly range: string;
  readonly bands: readonly { name: string; color: string; bits: string }[];
  readonly desc: string;
  readonly useCase: string;
  readonly code: string;
}

export const COLOR_MODES: readonly ColorModeSpec[] = [
  {
    mode: "1",
    title: "二值黑白",
    bpp: "1 bit / 像素（每像素占 1 字节）",
    range: "0 – 1",
    bands: [{ name: "B/W", color: "#151618", bits: "1 bit" }],
    desc: "仅表达黑或白两种状态，转换自灰度图时默认应用 Floyd-Steinberg 误差扩散抖动。",
    useCase: "文档扫描、传真归档、热敏打印与蒙版",
    code: 'bw = im.convert("1")  # 默认启用 Floyd-Steinberg 抖动',
  },
  {
    mode: "L",
    title: "8 位灰度",
    bpp: "8 bits / 像素",
    range: "0 – 255",
    bands: [{ name: "L (亮度)", color: "#5C636E", bits: "8 bits" }],
    desc: "按 ITU-R 601-2 加权系数提取亮度信息（0.299R + 0.587G + 0.114B）。",
    useCase: "计算机视觉预处理、Alpha 蒙版、黑白影调",
    code: 'gray = im.convert("L")',
  },
  {
    mode: "P",
    title: "调色板索引",
    bpp: "8 bits / 像素 + 调色板表",
    range: "索引 0 – 255",
    bands: [
      { name: "IDX", color: "#1D5FA7", bits: "8 bits" },
      { name: "LUT", color: "#B57D00", bits: "≤256 色" },
    ],
    desc: "每个像素存索引号，由独立颜色查找表映射到 RGB/RGBA。Pillow 13.0 起 invert/posterize/solarize 已原生支持 P 模式。",
    useCase: "GIF 动画、体积敏感的 PNG 图标与插画",
    code: 'pal = im.convert("P", palette=Image.Palette.ADAPTIVE, colors=64)',
  },
  {
    mode: "RGB",
    title: "真彩色",
    bpp: "24 bits / 像素",
    range: "每通道 0 – 255",
    bands: [
      { name: "R", color: "#D94626", bits: "8 bits" },
      { name: "G", color: "#1B7E4E", bits: "8 bits" },
      { name: "B", color: "#1D5FA7", bits: "8 bits" },
    ],
    desc: "最常用的加色三通道标准模式，覆盖绝大多数照片、屏幕渲染与 Web 图像。",
    useCase: "Web 图片、摄影处理、模型推理输入",
    code: 'rgb = im.convert("RGB")\nr, g, b = rgb.split()',
  },
  {
    mode: "RGBA",
    title: "真彩色 + 透明通道",
    bpp: "32 bits / 像素",
    range: "每通道 0 – 255",
    bands: [
      { name: "R", color: "#D94626", bits: "8 bits" },
      { name: "G", color: "#1B7E4E", bits: "8 bits" },
      { name: "B", color: "#1D5FA7", bits: "8 bits" },
      { name: "A", color: "#8C939E", bits: "8 bits" },
    ],
    desc: "在 RGB 基础上附加 8 位独立 Alpha 透明度，支持平滑半透明合成与 alpha_composite()。",
    useCase: "贴纸合成、UI 图标、水印叠加与抠图导出",
    code: 'rgba = im.convert("RGBA")\nImage.alpha_composite(bg, overlay)',
  },
  {
    mode: "CMYK",
    title: "印刷四色分色",
    bpp: "32 bits / 像素",
    range: "每通道 0 – 255",
    bands: [
      { name: "C", color: "#0097C7", bits: "8 bits" },
      { name: "M", color: "#C8346F", bits: "8 bits" },
      { name: "Y", color: "#E0B400", bits: "8 bits" },
      { name: "K", color: "#222428", bits: "8 bits" },
    ],
    desc: "面向胶印与数码印刷的减色模型，配合 ImageCms 可基于真实 ICC 特性文件精确分色。",
    useCase: "出版排版、包装印前、TIFF/JPEG 印刷交换",
    code: 'cmyk = im.convert("CMYK")',
  },
  {
    mode: "YCbCr",
    title: "亮度与色度分离",
    bpp: "24 bits / 像素",
    range: "每通道 0 – 255",
    bands: [
      { name: "Y (亮度)", color: "#4B5058", bits: "8 bits" },
      { name: "Cb", color: "#1D5FA7", bits: "8 bits" },
      { name: "Cr", color: "#D94626", bits: "8 bits" },
    ],
    desc: "遵循 JPEG 标准（而非 BT.2020）的色彩视频格式，便于对色度通道独立采样压缩。",
    useCase: "JPEG 编码管线、视频帧分析",
    code: 'ycc = im.convert("YCbCr")',
  },
  {
    mode: "LAB",
    title: "CIE L*a*b* 感知色",
    bpp: "24 bits / 像素",
    range: "L 0–255, a/b -128–127",
    bands: [
      { name: "L*", color: "#50555E", bits: "8 bits" },
      { name: "a*", color: "#C84B4B", bits: "8 bits" },
      { name: "b*", color: "#C99600", bits: "8 bits" },
    ],
    desc: "更接近人眼感知均匀度的色域空间，常用于色彩差异度量与专业调色流程。",
    useCase: "色差分析、精准色彩匹配",
    code: 'lab = im.convert("LAB")  # 建议配合 ImageCmsProfile 使用',
  },
  {
    mode: "HSV",
    title: "色相 / 饱和度 / 明度",
    bpp: "24 bits / 像素",
    range: "H 0–255 (映射 0°–360°)",
    bands: [
      { name: "H", color: "#D94626", bits: "8 bits" },
      { name: "S", color: "#B57D00", bits: "8 bits" },
      { name: "V", color: "#1D5FA7", bits: "8 bits" },
    ],
    desc: "将色彩属性直观解耦为色相、纯度与亮度，极易针对特定色相区域做掩码筛选。",
    useCase: "颜色分割、自动白平衡与色相偏移",
    code: 'hsv = im.convert("HSV")',
  },
  {
    mode: "F",
    title: "32 位浮点灰度",
    bpp: "32 bits / 像素",
    range: "FLOAT32",
    bands: [{ name: "F32", color: "#1B7E4E", bits: "32 bits" }],
    desc: "单通道高精度浮点像素存储，避免多步数学滤波过程中的整数截断误差。",
    useCase: "科学成像、HDR 亮度图与高程 DEM 数据",
    code: 'hdr = im.convert("F")\n# 注意：13.0 保存 PNG 前须显式转换为 I;16 等目标模式',
  },
];

export interface ReleaseHighlight {
  readonly tag: string;
  readonly title: string;
  readonly code?: string;
  readonly desc: string;
}

export const RELEASE_13_HIGHLIGHTS: readonly ReleaseHighlight[] = [
  {
    tag: "重采样",
    title: "新增 Magic Kernel Sharp 滤波",
    code: "Image.Resampling.MKS2013 / MKS2021",
    desc: "resize() 与 thumbnail() 正式支持 MKS2013 与 MKS2021，在缩略图边缘锐度与抑制振铃之间取得更优平衡。",
  },
  {
    tag: "调色板",
    title: "P 模式原生支持像素变换",
    code: "ImageOps.invert / posterize / solarize",
    desc: "直接作用于调色板颜色表并保留透明度索引，无需再绕道转为 RGB 后重新量化。",
  },
  {
    tag: "元数据",
    title: "XMP 命名空间保留选项",
    code: "im.getxmp(strip_namespaces=False)",
    desc: "可保留完整 {namespace-uri}local-name 标签键名，避免不同命名空间下的同名字段冲突。",
  },
  {
    tag: "字体与路径",
    title: "Font API 全面拥抱 PathLike",
    code: "ImageFont.load(Path('font.pil'))",
    desc: "load()、load_path() 与 FontFile.save() 现在直接接受 pathlib.Path 等 os.PathLike 对象。",
  },
  {
    tag: "PostScript",
    title: "PSDraw 文本安全转义",
    code: "ps.text(xy, text, escape=True)",
    desc: "新增仅限关键字的 escape 参数，防止 Windows 路径中的反斜杠被误解析为 PostScript 转义序列。",
  },
  {
    tag: "安全加固",
    title: "20+ 漏洞与健壮性修复",
    code: "OSS-Fuzz · BMP/TIFF/PDF/GIF",
    desc: "全面修复解码器内存放大、递归深度、越界读写及 EPS 参数注入等隐患，持续接受社区模糊测试护航。",
  },
];

export const RELEASE_13_BREAKING: readonly { title: string; detail: string }[] = [
  {
    title: "停止支持 Python 3.10",
    detail: "随着 Python 3.10 于 2026 年 10 月 EOL，Pillow 13.0 要求 Python 3.11 – 3.15。",
  },
  {
    title: "移除 I 模式保存 PNG 的静默截断",
    detail: "32 位 I 模式写入最多支持 16 位的 PNG 前，需显式调用 im.convert('I;16').save(...)。",
  },
  {
    title: "get_child_images() 移至 ImageFile",
    detail: "该方法依赖文件指针，现归位至 ImageFile.ImageFile.get_child_images()。",
  },
  {
    title: "清理历史遗留符号",
    detail: "移除 Image._show、ImageCmsProfile.product_name/product_info 以及 ExifTags.IFD.Makernote（请用 MakerNote）。",
  },
];

export interface CodeRecipe {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly desc: string;
  readonly filename: string;
  readonly code: string;
}

export const CODE_RECIPES: readonly CodeRecipe[] = [
  {
    id: "avif-mks",
    label: "AVIF + MKS2021",
    title: "高质量缩略图与 AVIF 现代格式输出",
    desc: "使用 Pillow 13.0 新增的 MKS2021 重采样核缩放，并通过内置 AVIF 编码器输出高压缩比图像。",
    filename: "thumbnail_avif.py",
    code: `from pathlib import Path
from PIL import Image, ImageOps

def make_thumbnail(src: Path, dst: Path, max_px: int = 800) -> None:
    with Image.open(src) as im:
        # 自动按 EXIF 方向旋正照片
        im = ImageOps.exif_transpose(im)
        # 使用 Pillow 13.0 新增的 Magic Kernel Sharp 2021
        im.thumbnail((max_px, max_px), Image.Resampling.MKS2021)
        im.save(
            dst.with_suffix(".avif"),
            format="AVIF",
            quality=78,
            speed=6,
            subsampling="4:2:0",
        )

make_thumbnail(Path("studio-optics.jpg"), Path("out/thumb"))`,
  },
  {
    id: "exif-xmp",
    label: "EXIF / XMP",
    title: "无损读取相机参数与带命名空间 XMP",
    desc: "惰性打开只读头部元数据，利用 Pillow 13.0 的 strip_namespaces=False 避免字段撞名。",
    filename: "inspect_metadata.py",
    code: `from PIL import ExifTags, Image

with Image.open("photo.jpg") as im:
    print(f"格式: {im.format}, 尺寸: {im.size}, 模式: {im.mode}")

    # 读取 EXIF（注意 13.0 已统一使用 MakerNote 大小写）
    exif = im.getexif()
    for tag_id, value in exif.items():
        name = ExifTags.TAGS.get(tag_id, tag_id)
        print(f"  EXIF {name}: {value}")

    # 保留完整命名空间 URI（需要安装可选依赖 defusedxml）
    xmp = im.getxmp(strip_namespaces=False)
    print(f"  XMP 节点数: {len(xmp)}")`,
  },
  {
    id: "palette-ops",
    label: "P 模式变换",
    title: "直接对调色板图像与动画帧做滤镜",
    desc: "Pillow 13.0 允许直接在 P 模式下调用 invert / posterize / solarize，保留原始透明索引。",
    filename: "palette_sequence.py",
    code: `from PIL import Image, ImageOps, ImageSequence

with Image.open("animation.gif") as im:
    frames = []
    for frame in ImageSequence.Iterator(im):
        p = frame.copy().convert("P")
        # Pillow 13.0 原生支持 P 模式反相，无需转回 RGB
        inverted = ImageOps.invert(p)
        frames.append(inverted)

    frames[0].save(
        "inverted.gif",
        save_all=True,
        append_images=frames[1:],
        duration=im.info.get("duration", 80),
        loop=0,
        optimize=True,
    )`,
  },
  {
    id: "free-threaded",
    label: "自由线程并发",
    title: "PEP 703 自由线程下的安全并发批处理",
    desc: "Pillow 大部分像素算子都会释放 GIL；每个线程处理独立 Image 实例或只读共享已加载图像。",
    filename: "parallel_batch.py",
    code: `from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageEnhance

def process_one(path: Path) -> str:
    with Image.open(path) as im:
        im.load()  # 单线程内完成文件解码
        sharp = ImageEnhance.Sharpness(im).enhance(1.35)
        out = Path("dist_imgs") / path.with_suffix(".webp").name
        out.parent.mkdir(parents=True, exist_ok=True)
        sharp.save(out, format="WEBP", quality=85)
        return out.name

files = list(Path("raw").glob("*.jpg"))
with ThreadPoolExecutor(max_workers=8) as pool:
    for done in pool.map(process_one, files):
        print("完成:", done)`,
  },
  {
    id: "draw-watermark",
    label: "绘图与水印",
    title: "半透明抗锯齿标注与 PathLike 字体",
    desc: "结合 ImageDraw 与 alpha_composite 精确绘制角标与文字水印。",
    filename: "watermark.py",
    code: `from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

font_path = Path("assets/StackSansHeadline-300.ttf")
font = ImageFont.truetype(font_path, 36)

with Image.open("studio-optics.jpg").convert("RGBA") as base:
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    label = "Pillow 13.0"
    bbox = draw.textbbox((0, 0), label, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad = 24
    box = (base.width - w - pad * 2, base.height - h - pad * 2, base.width - 16, base.height - 16)

    draw.rounded_rectangle(box, radius=8, fill=(17, 19, 21, 200))
    draw.text((box[0] + 16, box[1] + 12), label, font=font, fill=(247, 245, 240, 255))

    result = Image.alpha_composite(base, overlay).convert("RGB")
    result.save("watermarked.jpg", quality=92)`,
  },
];

export type FormatSupport = "full" | "read" | "write" | "identify";

export interface ImageFormatEntry {
  readonly name: string;
  readonly ext: string;
  readonly support: FormatSupport;
  readonly note: string;
  readonly tags: readonly string[];
  readonly anchor: string;
}

/** 完整收录 python-pillow/Pillow docs/handbook/image-file-formats.rst 全部 48 种格式 */
export const FORMATS: readonly ImageFormatEntry[] = [
  // 完全支持（读 + 写）：23 种
  { name: "AVIF", ext: ".avif", support: "full", note: "AV1 现代图像与多帧动画，支持 ICC / EXIF / XMP", tags: ["现代", "动画", "透明"], anchor: "avif" },
  { name: "BLP", ext: ".blp", support: "full", note: "暴雪游戏纹理容器格式（BLP1 / BLP2）", tags: ["游戏", "纹理"], anchor: "blp" },
  { name: "BMP", ext: ".bmp", support: "full", note: "Windows 位图，常见无压缩或 RLE 编码", tags: ["位图", "无损"], anchor: "bmp" },
  { name: "DDS", ext: ".dds", support: "full", note: "DirectDraw Surface 游戏贴图与 mipmap 纹理", tags: ["游戏", "纹理"], anchor: "dds" },
  { name: "DIB", ext: ".dib", support: "full", note: "设备无关位图，与 BMP 同源", tags: ["位图"], anchor: "dib" },
  { name: "EPS", ext: ".eps / .ps", support: "full", note: "封装 PostScript 矢量/位图（读依赖 Ghostscript）", tags: ["印刷", "矢量"], anchor: "eps" },
  { name: "GIF", ext: ".gif", support: "full", note: "调色板索引动画与单色透明，支持多帧保存", tags: ["动画", "透明", "调色板"], anchor: "gif" },
  { name: "ICNS", ext: ".icns", support: "full", note: "macOS 应用多分辨率与 Retina 图标集", tags: ["图标", "透明", "多页"], anchor: "icns" },
  { name: "ICO", ext: ".ico", support: "full", note: "Windows 图标，13.0 支持直接保存 <16×16 小尺寸", tags: ["图标", "透明", "多页"], anchor: "ico" },
  { name: "JPEG", ext: ".jpg / .jpeg", support: "full", note: "最通用的有损摄影格式，支持渐进式与 draft()", tags: ["摄影", "EXIF"], anchor: "jpeg" },
  { name: "JPEG 2000", ext: ".jp2 / .j2k", support: "full", note: "小波压缩与无损模式（依赖 OpenJPEG）", tags: ["摄影", "无损"], anchor: "jpeg-2000" },
  { name: "MPO", ext: ".mpo", support: "full", note: "多图立体相机 JPEG 封装格式", tags: ["摄影", "多页"], anchor: "mpo" },
  { name: "MSP", ext: ".msp", support: "full", note: "早期 Windows Paint 1-bit 位图格式", tags: ["复古", "位图"], anchor: "msp" },
  { name: "PCX", ext: ".pcx", support: "full", note: "经典 ZSoft 画笔 RLE 图像格式", tags: ["复古", "无损"], anchor: "pcx" },
  { name: "PNG", ext: ".png", support: "full", note: "无损压缩与完整 Alpha 透明，支持 APNG 动画", tags: ["无损", "透明", "动画"], anchor: "png" },
  { name: "PPM", ext: ".ppm / .pgm / .pbm", support: "full", note: "Netpbm 极简无压缩便携像素图家族", tags: ["无损", "科学"], anchor: "ppm" },
  { name: "QOI", ext: ".qoi", support: "full", note: "Quite OK Image 极速无损 RGB/RGBA 格式", tags: ["现代", "无损", "透明"], anchor: "qoi" },
  { name: "SGI", ext: ".sgi / .rgb", support: "full", note: "Silicon Graphics 图形工作站图像格式", tags: ["无损", "复古"], anchor: "sgi" },
  { name: "SPIDER", ext: ".spi", support: "full", note: "冷冻电镜与科学图像处理浮点格式", tags: ["科学"], anchor: "spider" },
  { name: "TGA", ext: ".tga", support: "full", note: "Truevision Targa，广泛用于视觉特效与游戏资产", tags: ["游戏", "透明"], anchor: "tga" },
  { name: "TIFF", ext: ".tif / .tiff", support: "full", note: "印刷与归档标准，支持多页、ICC 与多种压缩", tags: ["印刷", "多页", "无损", "EXIF"], anchor: "tiff" },
  { name: "WebP", ext: ".webp", support: "full", note: "现代 Web 图像，兼顾有损/无损/透明/动画", tags: ["现代", "动画", "透明"], anchor: "webp" },
  { name: "XBM", ext: ".xbm", support: "full", note: "X11 单色 C 头文件位图", tags: ["复古"], anchor: "xbm" },

  // 仅读取：19 种
  { name: "CUR", ext: ".cur", support: "read", note: "Windows 鼠标光标图像", tags: ["图标", "透明"], anchor: "cur" },
  { name: "DCX", ext: ".dcx", support: "read", note: "多页 PCX 传真图像容器", tags: ["多页", "复古"], anchor: "dcx" },
  { name: "FITS", ext: ".fits / .fit", support: "read", note: "天文学标准柔性图像传输系统数据", tags: ["科学"], anchor: "fits" },
  { name: "FLI / FLC", ext: ".fli / .flc", support: "read", note: "Autodesk Animator 经典动画序列", tags: ["动画", "复古"], anchor: "fli-flc" },
  { name: "FPX", ext: ".fpx", support: "read", note: "FlashPix 多分辨率图像（需安装 olefile）", tags: ["复古"], anchor: "fpx" },
  { name: "FTEX", ext: ".ftex", support: "read", note: "Outerra 3D 引擎纹理格式", tags: ["游戏", "纹理"], anchor: "ftex" },
  { name: "GBR", ext: ".gbr", support: "read", note: "GIMP 画笔文件（V1 / V2）", tags: ["设计"], anchor: "gbr" },
  { name: "IMT", ext: ".imt", support: "read", note: "IM Tools 科学图像格式", tags: ["科学"], anchor: "imt" },
  { name: "IPTC / NAA", ext: ".iptc", support: "read", note: "新闻摄影元数据与图像传输格式", tags: ["摄影"], anchor: "iptc-naa" },
  { name: "McIdas", ext: ".area", support: "read", note: "气象卫星云图 Area 文件格式", tags: ["科学"], anchor: "mcidas" },
  { name: "MIC", ext: ".mic", support: "read", note: "Microsoft Image Composer（需安装 olefile）", tags: ["复古"], anchor: "mic" },
  { name: "PCD", ext: ".pcd", support: "read", note: "柯达 Photo CD 胶片扫描档案格式", tags: ["摄影", "复古"], anchor: "pcd" },
  { name: "PIXAR", ext: ".pxr", support: "read", note: "Pixar 早期光栅图像格式", tags: ["复古"], anchor: "pixar" },
  { name: "PSD", ext: ".psd", support: "read", note: "Adobe Photoshop 分层文档与合并图读取", tags: ["设计", "多页"], anchor: "psd" },
  { name: "SUN", ext: ".ras / .sun", support: "read", note: "Sun Microsystems 光栅格式", tags: ["复古"], anchor: "sun" },
  { name: "WAL", ext: ".wal", support: "read", note: "Quake II 游戏引擎纹理格式", tags: ["游戏", "纹理"], anchor: "wal" },
  { name: "WMF / EMF", ext: ".wmf / .emf", support: "read", note: "Windows 图元矢量文件（按光栅读取）", tags: ["矢量"], anchor: "wmf-emf" },
  { name: "XPM", ext: ".xpm", support: "read", note: "X11 彩色像素映射文件", tags: ["复古"], anchor: "xpm" },
  { name: "XV thumbnails", ext: ".xv", support: "read", note: "经典 XV 图像查看器缩略图", tags: ["复古"], anchor: "xv-thumbnails" },

  // 仅写入：2 种
  { name: "PALM", ext: ".palm", support: "write", note: "Palm OS 掌上设备位图导出", tags: ["复古"], anchor: "palm" },
  { name: "PDF", ext: ".pdf", support: "write", note: "单页或多页图像直接合成 PDF 文档", tags: ["印刷", "多页"], anchor: "pdf" },

  // 仅识别：4 种
  { name: "BUFR", ext: ".bufr", support: "identify", note: "气象数据二进制通用表示格式", tags: ["科学"], anchor: "bufr" },
  { name: "GRIB", ext: ".grib", support: "identify", note: "世界气象组织网格数据格式", tags: ["科学"], anchor: "grib" },
  { name: "HDF5", ext: ".h5 / .hdf5", support: "identify", note: "科学计算分层数据容器（识别头）", tags: ["科学"], anchor: "hdf5" },
  { name: "MPEG", ext: ".mpeg / .mpg", support: "identify", note: "MPEG 视频流头部识别", tags: ["视频"], anchor: "mpeg" },
];

export interface InstallPlatform {
  readonly id: string;
  readonly label: string;
  readonly summary: string;
  readonly command: string;
  readonly extra?: string;
}

export const INSTALL_PLATFORMS: readonly InstallPlatform[] = [
  {
    id: "pip",
    label: "pip（推荐）",
    summary: "覆盖 Python 3.11 – 3.15 的官方预编译 wheel，已内置 libjpeg-turbo、zlib、libwebp、libavif、OpenJPEG、LittleCMS2 等主流编解码库。",
    command: "python3 -m pip install --upgrade pip\npython3 -m pip install --upgrade Pillow",
    extra: "运行 python3 -m PIL 可查看当前环境已启用的全部解码器与特性版本。",
  },
  {
    id: "uv",
    label: "uv / 可选扩展",
    summary: "搭配现代包管理器 uv 极速安装；按需追加 defusedxml（解析 XMP）与 olefile（读取 FPX/MIC）。",
    command: 'uv add "pillow>=13.0.0"\n# 或追加 XMP / FPX / MIC 可选依赖\nuv add "pillow[xmp,fpx]"',
    extra: "也可通过 pip 安装：python3 -m pip install --upgrade defusedxml olefile。",
  },
  {
    id: "linux",
    label: "Linux",
    summary: "官方提供 manylinux x86_64 与 aarch64 预编译 wheel（含大部分可选库，Raqm 复杂排版需系统安装 FriBiDi）。",
    command: "python3 -m pip install --upgrade Pillow\n# 或通过系统包管理器\n# Debian/Ubuntu: sudo apt install python3-pil",
  },
  {
    id: "macos",
    label: "macOS",
    summary: "提供 Intel x86_64 与 Apple Silicon arm64 独立预编译 wheel；内置 Raqm 与 FriBiDi 供应商依赖。",
    command: "python3 -m pip install --upgrade Pillow",
    extra: "如需 universal2 通用包，可用 delocate 的 fuse_wheels 合并双架构 wheel。",
  },
  {
    id: "windows",
    label: "Windows",
    summary: "官方完整提供 x86、x86_64 与 arm64 架构 wheel，开箱即用无需本地编译 C 扩展。",
    command: "py -m pip install --upgrade pip\npy -m pip install --upgrade Pillow",
  },
  {
    id: "mobile",
    label: "iOS / Android",
    summary: "Pillow 13.0 为移动端 Python 分发提供原生预编译 wheel（arm64 真机与 x86_64/arm64 模拟器）。",
    command: "# 通过 Briefcase / Chaquopy / cibuildwheel 直接拉取官方轮子\npython3 -m pip install pillow==13.0.0",
    extra: "移动端 wheel 默认不启用 Raqm 与 libimagequant。",
  },
  {
    id: "freebsd",
    label: "FreeBSD",
    summary: "可通过 FreeBSD 官方 Ports 或 pkg 二进制包直接安装。",
    command: "pkg install py312-pillow\n# 或从 Ports 构建\ncd /usr/ports/graphics/py-pillow && make install clean",
  },
];

export interface CoreModule {
  readonly name: string;
  readonly summary: string;
  readonly doc: string;
}

export const CORE_MODULES: readonly CoreModule[] = [
  { name: "Image", summary: "核心 Image 类与 open / new / merge / alpha_composite", doc: "Image.html" },
  { name: "ImageOps", summary: "自动对比度、EXIF 旋正、拟合裁剪、灰度、反相、色调分离", doc: "ImageOps.html" },
  { name: "ImageFilter", summary: "高斯模糊、锐化、UnsharpMask、边缘检测与自定义卷积核", doc: "ImageFilter.html" },
  { name: "ImageEnhance", summary: "亮度、对比度、色彩饱和度与锐度的无级增强", doc: "ImageEnhance.html" },
  { name: "ImageDraw", summary: "抗锯齿几何图形、圆角矩形、多边形与文字渲染", doc: "ImageDraw.html" },
  { name: "ImageFont", summary: "FreeType2 / OpenType / 可变字体与 PathLike 路径", doc: "ImageFont.html" },
  { name: "ImageCms", summary: "基于 LittleCMS2 的 ICC 色彩特性文件转换与软打样", doc: "ImageCms.html" },
  { name: "ImageChops", summary: "逐通道算术与混合运算（multiply、screen、difference、offset）", doc: "ImageChops.html" },
  { name: "ImageSequence", summary: "优雅遍历 GIF / WebP / AVIF / TIFF 多帧动画与文档页面", doc: "ImageSequence.html" },
  { name: "ImageColor", summary: "解析 CSS 命名色、十六进制、RGB/HSL 字符串为像素元组", doc: "ImageColor.html" },
  { name: "ImageStat", summary: "单通道均值、方差、中位数、极值等全局图像统计", doc: "ImageStat.html" },
  { name: "ImageMorph", summary: "二值图像形态学腐蚀、膨胀与结构元匹配", doc: "ImageMorph.html" },
  { name: "ImageMath", summary: "安全的图像表达式运算（lambda_eval / unsafe_eval）", doc: "ImageMath.html" },
  { name: "ExifTags", summary: "EXIF 与 IFD（含 MakerNote / GPS）标签 ID 枚举与名称映射", doc: "ExifTags.html" },
  { name: "features", summary: "运行时查询已编译的编解码器与系统特性支持情况", doc: "features.html" },
];

export const TIMELINE: readonly { year: string; title: string; desc: string }[] = [
  {
    year: "1995",
    title: "PIL 诞生",
    desc: "Fredrik Lundh（Effbot）启动 Python Imaging Library，为早期 Python 生态引入跨平台光栅图像处理能力。",
  },
  {
    year: "2009",
    title: "PIL 1.1.7 停止更新",
    desc: "原版 PIL 发布最后一个正式版本，此后不再适配 Python 3 与现代打包生态。",
  },
  {
    year: "2010",
    title: "Pillow 分支启航",
    desc: "Jeffrey 'Alex' Clark 创建兼容分支 Pillow，在保留 from PIL import Image 路径下恢复活跃开发与 PyPI 发布。",
  },
  {
    year: "2020",
    title: "PEP 541 正式继承",
    desc: "PyPI 管理员宣布原版 PIL 包废弃，确立 Pillow 为全球 Python 社区事实上的图像标准库。",
  },
  {
    year: "2022",
    title: "致敬 Fredrik Lundh",
    desc: "Pillow 9.0.0 献给 2021 年 11 月逝世的 PIL 创始人 Fredrik Lundh，铭记他对 Python 的奠基贡献。",
  },
  {
    year: "2025",
    title: "Pillow 12 现代架构",
    desc: "引入原生 AVIF 读写、LittleCMS2 Flags 强类型枚举、全面类型标注（py.typed）与 PEP 703 自由线程支持。",
  },
  {
    year: "2026",
    title: "Pillow 13.0.0",
    desc: "新增 MKS2013 / MKS2021 重采样核、P 模式像素算子、XMP 命名空间控制与 20+ 项安全加固。",
  },
];

export const MAINTAINERS: readonly { name: string; role: string; handle: string; url: string }[] = [
  { name: "Jeffrey 'Alex' Clark", role: "创始人与维护者", handle: "aclark4life", url: "https://github.com/sponsors/aclark4life" },
  { name: "Andrew Murray", role: "核心维护者", handle: "radarhere", url: "https://github.com/sponsors/radarhere" },
  { name: "Eric Soroos", role: "核心维护者", handle: "wiredfool", url: "https://github.com/sponsors/wiredfool" },
  { name: "Hugo van Kemenade", role: "核心维护者", handle: "hugovk", url: "https://github.com/sponsors/hugovk" },
  { name: "Amy Clark", role: "赞助协调人", handle: "aec0000", url: "https://www.linkedin.com/in/aec0000/" },
];

export const BACKERS: readonly { name: string; role: string }[] = [
  { name: "Tidelift", role: "自 2018 年起提供企业级安全维护订阅" },
  { name: "Thanks.dev", role: "自 2023 年起按依赖权重分配社区捐赠" },
  { name: "GitHub Sponsors", role: "自 2026 年起支持直接赞助核心团队" },
  { name: "OpenSSF", role: "Best Practices 工程与供应链安全认证" },
  { name: "OSS-Fuzz", role: "持续模糊测试覆盖图像解码与字体引擎" },
  { name: "Zenodo", role: "为每一个正式发行版铸造长期 DOI" },
];

export const FAQ_ITEMS: readonly { q: string; a: string }[] = [
  {
    q: "Pillow 和当年的 PIL 是什么关系？",
    a: "Pillow 是原版 PIL（Python Imaging Library）的活跃继承分支。PIL 由 Fredrik Lundh 创建于 1995 年、2009 年停更；2010 年 Jeffrey 'Alex' Clark 接续维护并命名 Pillow，2020 年经 PEP 541 流程正式确认。导入路径依然是 from PIL import Image，历史代码无需修改即可平滑迁移。",
  },
  {
    q: "Pillow 13.0.0 支持哪些 Python 版本？",
    a: "Pillow 13.0.0 已移除对 EOL 的 Python 3.10 的支持，当前官方支持并发布预编译 wheel 的版本为 Python 3.11、3.12、3.13、3.14、3.15，同时兼容 PyPy 与 PEP 703 自由线程（Free-threaded）Python 构建。",
  },
  {
    q: "安装时需要本机安装 C 编译器或解码库吗？",
    a: "不需要。PyPI 上发布的官方 wheel（覆盖 Linux、macOS、Windows、iOS 与 Android）已经静态打包了 JPEG、PNG、WebP、AVIF、TIFF、JPEG 2000 与 LittleCMS2 等常用依赖库，直接执行 pip install --upgrade Pillow 即可开箱使用。",
  },
  {
    q: "为什么从 12.x 升级到 13.0.0 时保存 PNG 会报错？",
    a: "PNG 单通道最高支持 16 位，而 I 模式是 32 位有符号整数。过去 Pillow 会悄悄截断数据，13.0.0 移除了这一隐式行为以防数据丢失。请在保存前显式转换，例如：im.convert('I;16').save('out.png')。",
  },
  {
    q: "新的 MKS2013 和 MKS2021 重采样算法适合什么时候用？",
    a: "它们是 Magic Kernel Sharp 的两个版本，可通过 Image.Resampling.MKS2013 与 Image.Resampling.MKS2021 调用。相比传统 BICUBIC 和 LANCZOS，它们在文字、条码和自然纹理缩小时能提供更干净的边缘锐度并有效控制振铃。",
  },
  {
    q: "处理超高分辨率图像如何避免内存暴涨？",
    a: "Image.open() 采用惰性解码，仅读文件头而不加载像素。生成 JPEG 缩略图时可先调用 im.draft() 让解码器直接按比例降采样，或使用 im.thumbnail() 限制尺寸。同时 Pillow 默认启用 Image.MAX_IMAGE_PIXELS 解压炸弹防护。",
  },
  {
    q: "可以在多线程中并发运行 Pillow 吗？",
    a: "可以。Pillow 大多数像素处理操作会释放 GIL，支持标准与自由线程 Python 并行执行。请确保每个线程操作独立的 Image 对象；若需共享同一对象，先在主线程调用 im.load() 且切勿在并发读取期间做原地修改、seek() 或 close()。",
  },
  {
    q: "Pillow 采用什么开源许可证？",
    a: "沿用宽松的 MIT-CMU 许可证，允许自由用于商业产品、闭源系统与再分发，只需在分发副本中保留原作者版权声明与许可文本。",
  },
  {
    q: "发现安全漏洞应当如何报告？",
    a: "请勿在公开 Issue 中披露敏感漏洞。请直接通过 GitHub 私密安全通道（Security Advisories）提交，或通过 Tidelift 安全渠道联系，由维护者协调修复与 CVE 披露。",
  },
];
