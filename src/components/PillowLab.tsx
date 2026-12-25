import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  SplitSquareHorizontal,
  Upload,
} from "lucide-react";
import { asset } from "../lib/base";
import PythonCode from "./PythonCode";

type ChannelMode = "rgb" | "l" | "r" | "g" | "b" | "cmyk" | "dither";
type EffectMode = "none" | "invert" | "posterize" | "solarize" | "edges" | "emboss" | "pixelate";
type ExportFormat = "png" | "webp" | "jpeg";

interface PipelineState {
  channel: ChannelMode;
  effect: EffectMode;
  blur: number;
  contrast: number;
  brightness: number;
  color: number;
  posterizeBits: number;
  solarizeThreshold: number;
  pixelBlock: number;
  mirror: boolean;
  flip: boolean;
  rotate90: number; // 0, 1, 2, 3
}

const DEFAULT_STATE: PipelineState = {
  channel: "rgb",
  effect: "none",
  blur: 0,
  contrast: 1,
  brightness: 1,
  color: 1,
  posterizeBits: 3,
  solarizeThreshold: 128,
  pixelBlock: 14,
  mirror: false,
  flip: false,
  rotate90: 0,
};

const SAMPLES = [
  { id: "optics", label: "光学棱镜", src: asset("samples/studio-optics.jpg") },
  { id: "film", label: "胶卷暗盒", src: asset("samples/film-cartridges.jpg") },
  { id: "moss", label: "林间苔藓", src: asset("samples/moss-floor.jpg") },
  { id: "lichens", label: "地衣露珠", src: asset("samples/lichens.jpg") },
] as const;

const CHANNELS: readonly { id: ChannelMode; label: string }[] = [
  { id: "rgb", label: "RGB 原色" },
  { id: "l", label: "L 灰度" },
  { id: "r", label: "R 通道" },
  { id: "g", label: "G 通道" },
  { id: "b", label: "B 通道" },
  { id: "cmyk", label: "CMYK 模拟" },
  { id: "dither", label: "1-bit 抖动" },
];

const EFFECTS: readonly { id: EffectMode; label: string }[] = [
  { id: "none", label: "无" },
  { id: "invert", label: "反相 invert" },
  { id: "posterize", label: "色调分离" },
  { id: "solarize", label: "过曝 solarize" },
  { id: "edges", label: "边缘检测" },
  { id: "emboss", label: "浮雕 EMBOSS" },
  { id: "pixelate", label: "像素化" },
];

const CANVAS_W = 720;
const CANVAS_H = 540;

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/** 分离式滑动窗口盒模糊（近似高斯模糊，O(W*H) 与半径无关，丝滑无卡顿） */
function fastBoxBlur(data: Uint8ClampedArray, w: number, h: number, radius: number) {
  if (radius <= 0) return;
  const tmp = new Uint8ClampedArray(data.length);
  const diam = radius * 2 + 1;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    for (let k = -radius; k <= radius; k++) {
      const cx = Math.max(0, Math.min(w - 1, k));
      const p = (row + cx) * 4;
      rSum += data[p];
      gSum += data[p + 1];
      bSum += data[p + 2];
    }
    for (let x = 0; x < w; x++) {
      const q = (row + x) * 4;
      tmp[q] = rSum / diam;
      tmp[q + 1] = gSum / diam;
      tmp[q + 2] = bSum / diam;
      tmp[q + 3] = 255;

      const xOut = Math.max(0, x - radius);
      const xIn = Math.min(w - 1, x + radius + 1);
      const pOut = (row + xOut) * 4;
      const pIn = (row + xIn) * 4;
      rSum += data[pIn] - data[pOut];
      gSum += data[pIn + 1] - data[pOut + 1];
      bSum += data[pIn + 2] - data[pOut + 2];
    }
  }

  for (let x = 0; x < w; x++) {
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    for (let k = -radius; k <= radius; k++) {
      const cy = Math.max(0, Math.min(h - 1, k));
      const p = (cy * w + x) * 4;
      rSum += tmp[p];
      gSum += tmp[p + 1];
      bSum += tmp[p + 2];
    }
    for (let y = 0; y < h; y++) {
      const q = (y * w + x) * 4;
      data[q] = rSum / diam;
      data[q + 1] = gSum / diam;
      data[q + 2] = bSum / diam;

      const yOut = Math.max(0, y - radius);
      const yIn = Math.min(h - 1, y + radius + 1);
      const pOut = (yOut * w + x) * 4;
      const pIn = (yIn * w + x) * 4;
      rSum += tmp[pIn] - tmp[pOut];
      gSum += tmp[pIn + 1] - tmp[pOut + 1];
      bSum += tmp[pIn + 2] - tmp[pOut + 2];
    }
  }
}

/** 3x3 真实卷积核（FIND_EDGES / EMBOSS） */
function applyKernel3x3(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  kernel: readonly number[],
  offset: number,
) {
  const src = new Uint8ClampedArray(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const sy = Math.max(0, Math.min(h - 1, y + ky));
        for (let kx = -1; kx <= 1; kx++) {
          const sx = Math.max(0, Math.min(w - 1, x + kx));
          const p = (sy * w + sx) * 4;
          const weight = kernel[(ky + 1) * 3 + (kx + 1)];
          r += src[p] * weight;
          g += src[p + 1] * weight;
          b += src[p + 2] * weight;
        }
      }
      const q = (y * w + x) * 4;
      data[q] = clamp255(r + offset);
      data[q + 1] = clamp255(g + offset);
      data[q + 2] = clamp255(b + offset);
    }
  }
}

/** Floyd-Steinberg 误差扩散 1-bit 黑白抖动（对应 im.convert("1")） */
function applyDither(data: Uint8ClampedArray, w: number, h: number) {
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const oldVal = gray[idx];
      const newVal = oldVal >= 128 ? 255 : 0;
      const err = oldVal - newVal;
      gray[idx] = newVal;
      if (x + 1 < w) gray[idx + 1] += (err * 7) / 16;
      if (y + 1 < h) {
        if (x > 0) gray[idx + w - 1] += (err * 3) / 16;
        gray[idx + w] += (err * 5) / 16;
        if (x + 1 < w) gray[idx + w + 1] += (err * 1) / 16;
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    const v = gray[i] >= 128 ? 255 : 0;
    const p = i * 4;
    data[p] = v;
    data[p + 1] = v;
    data[p + 2] = v;
  }
}

function generatePythonCode(s: PipelineState, format: ExportFormat): string {
  const lines: string[] = [];
  const imports = new Set<string>(["Image"]);
  if (s.mirror || s.flip || s.effect === "invert" || s.effect === "posterize" || s.effect === "solarize") {
    imports.add("ImageOps");
  }
  if (s.blur > 0 || s.effect === "edges" || s.effect === "emboss") {
    imports.add("ImageFilter");
  }
  if (s.brightness !== 1 || s.contrast !== 1 || s.color !== 1) {
    imports.add("ImageEnhance");
  }

  lines.push(`from PIL import ${Array.from(imports).sort().join(", ")}`);
  lines.push("");
  lines.push('im = Image.open("photo.jpg").convert("RGB")');

  if (s.mirror) lines.push("im = ImageOps.mirror(im)");
  if (s.flip) lines.push("im = ImageOps.flip(im)");
  if (s.rotate90 === 1) lines.push("im = im.transpose(Image.Transpose.ROTATE_270)");
  if (s.rotate90 === 2) lines.push("im = im.transpose(Image.Transpose.ROTATE_180)");
  if (s.rotate90 === 3) lines.push("im = im.transpose(Image.Transpose.ROTATE_90)");

  if (s.channel === "l") lines.push('im = im.convert("L")');
  else if (s.channel === "r") lines.push('im = im.getchannel("R")');
  else if (s.channel === "g") lines.push('im = im.getchannel("G")');
  else if (s.channel === "b") lines.push('im = im.getchannel("B")');
  else if (s.channel === "cmyk") lines.push('im = im.convert("CMYK")');
  else if (s.channel === "dither") lines.push('im = im.convert("1")  # Floyd-Steinberg');

  if (s.brightness !== 1) {
    lines.push(`im = ImageEnhance.Brightness(im).enhance(${s.brightness.toFixed(2)})`);
  }
  if (s.contrast !== 1) {
    lines.push(`im = ImageEnhance.Contrast(im).enhance(${s.contrast.toFixed(2)})`);
  }
  if (s.color !== 1 && s.channel !== "l" && s.channel !== "dither") {
    lines.push(`im = ImageEnhance.Color(im).enhance(${s.color.toFixed(2)})`);
  }

  if (s.blur > 0) {
    lines.push(`im = im.filter(ImageFilter.GaussianBlur(radius=${s.blur}))`);
  }

  if (s.effect === "invert") {
    lines.push("im = ImageOps.invert(im)");
  } else if (s.effect === "posterize") {
    lines.push(`im = ImageOps.posterize(im, bits=${s.posterizeBits})`);
  } else if (s.effect === "solarize") {
    lines.push(`im = ImageOps.solarize(im, threshold=${s.solarizeThreshold})`);
  } else if (s.effect === "edges") {
    lines.push("im = im.filter(ImageFilter.FIND_EDGES)");
  } else if (s.effect === "emboss") {
    lines.push("im = im.filter(ImageFilter.EMBOSS)");
  } else if (s.effect === "pixelate") {
    lines.push(`w, h = im.size`);
    lines.push(
      `im = im.resize((w // ${s.pixelBlock}, h // ${s.pixelBlock}), Image.Resampling.NEAREST).resize((w, h), Image.Resampling.NEAREST)`,
    );
  }

  const ext = format === "jpeg" ? "jpg" : format;
  lines.push(`im.save("output.${ext}", format="${format.toUpperCase()}")`);
  return lines.join("\n");
}

function drawHistogram(
  canvas: HTMLCanvasElement | null,
  rBins: Uint32Array,
  gBins: Uint32Array,
  bBins: Uint32Array,
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  let maxBin = 1;
  for (let i = 2; i < 254; i++) {
    if (rBins[i] > maxBin) maxBin = rBins[i];
    if (gBins[i] > maxBin) maxBin = gBins[i];
    if (bBins[i] > maxBin) maxBin = bBins[i];
  }

  // 水平基准参考线
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.33);
  ctx.lineTo(w, h * 0.33);
  ctx.moveTo(0, h * 0.66);
  ctx.lineTo(w, h * 0.66);
  ctx.stroke();

  const plot = (bins: Uint32Array, stroke: string, fill: string) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * w;
      const norm = Math.min(1, bins[i] / (maxBin * 1.05));
      const y = h - norm * (h - 6);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  plot(rBins, "rgba(235, 97, 68, 0.9)", "rgba(235, 97, 68, 0.16)");
  plot(gBins, "rgba(62, 196, 131, 0.9)", "rgba(62, 196, 131, 0.14)");
  plot(bBins, "rgba(96, 165, 250, 0.9)", "rgba(96, 165, 250, 0.16)");
}

export default function PillowLab() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const origCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [sampleIdx, setSampleIdx] = useState(0);
  const [customSrc, setCustomSrc] = useState<string | null>(null);
  const [customName, setCustomName] = useState<string | null>(null);
  const [state, setState] = useState<PipelineState>(DEFAULT_STATE);
  const [splitMode, setSplitMode] = useState(true);
  const [splitPos, setSplitPos] = useState(52); // 百分比
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [exportFmt, setExportFmt] = useState<ExportFormat>("png");
  const [copied, setCopied] = useState(false);
  const [imgReady, setImgReady] = useState(false);
  const [renderMs, setRenderMs] = useState(0);

  const activeSrc = customSrc ?? SAMPLES[sampleIdx].src;

  const update = <K extends keyof PipelineState>(key: K, val: PipelineState[K]) => {
    setState((prev) => ({ ...prev, [key]: val }));
  };

  // 加载源图像
  useEffect(() => {
    setImgReady(false);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = activeSrc;
    img.onload = () => {
      imgRef.current = img;
      setImgReady(true);
    };
    return () => {
      img.onload = null;
    };
  }, [activeSrc]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // 真实逐像素渲染管线
  const renderPipeline = useCallback(() => {
    const img = imgRef.current;
    const origCanvas = origCanvasRef.current;
    const outCanvas = outCanvasRef.current;
    if (!img || !origCanvas || !outCanvas || !imgReady) return;

    const t0 = performance.now();

    if (origCanvas.width !== CANVAS_W || origCanvas.height !== CANVAS_H) {
      origCanvas.width = CANVAS_W;
      origCanvas.height = CANVAS_H;
      outCanvas.width = CANVAS_W;
      outCanvas.height = CANVAS_H;
    }

    const origCtx = origCanvas.getContext("2d", { willReadFrequently: true });
    const outCtx = outCanvas.getContext("2d", { willReadFrequently: true });
    if (!origCtx || !outCtx) return;

    const drawTransformed = (ctx: CanvasRenderingContext2D, withGeometry: boolean) => {
      ctx.save();
      ctx.fillStyle = "#111315";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);

      if (withGeometry) {
        if (state.rotate90 !== 0) {
          ctx.rotate((state.rotate90 * Math.PI) / 2);
        }
        ctx.scale(state.mirror ? -1 : 1, state.flip ? -1 : 1);
      }

      const rotatedOdd = withGeometry && state.rotate90 % 2 === 1;
      const targetW = rotatedOdd ? CANVAS_H : CANVAS_W;
      const targetH = rotatedOdd ? CANVAS_W : CANVAS_H;
      const scale = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    };

    // 原图只应用无变换画布，确保 Before/After 清晰对照
    drawTransformed(origCtx, false);
    drawTransformed(outCtx, true);

    const frame = outCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const d = frame.data;

    // 1. 像素增强（亮度 / 对比度 / 饱和度）+ 通道模式
    const { channel, brightness, contrast, color, effect } = state;
    const hasTone = brightness !== 1 || contrast !== 1 || color !== 1 || channel !== "rgb";

    if (hasTone && channel !== "dither") {
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i] * brightness;
        let g = d[i + 1] * brightness;
        let b = d[i + 2] * brightness;

        if (contrast !== 1) {
          r = (r - 128) * contrast + 128;
          g = (g - 128) * contrast + 128;
          b = (b - 128) * contrast + 128;
        }

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (color !== 1) {
          r = lum + (r - lum) * color;
          g = lum + (g - lum) * color;
          b = lum + (b - lum) * color;
        }

        if (channel === "l") {
          r = lum;
          g = lum;
          b = lum;
        } else if (channel === "r") {
          g = r;
          b = r;
        } else if (channel === "g") {
          r = g;
          b = g;
        } else if (channel === "b") {
          r = b;
          g = b;
        } else if (channel === "cmyk") {
          // 轻度印刷色域模拟（压暗高饱和亮部，略带暖墨感）
          const c = 1 - clamp255(r) / 255;
          const m = 1 - clamp255(g) / 255;
          const y = 1 - clamp255(b) / 255;
          const k = Math.min(c, m, y) * 0.85;
          r = 255 * (1 - Math.min(1, c * 0.94 + k * 0.15));
          g = 255 * (1 - Math.min(1, m * 0.96 + k * 0.12));
          b = 255 * (1 - Math.min(1, y * 0.9 + k * 0.18));
        }

        d[i] = clamp255(r);
        d[i + 1] = clamp255(g);
        d[i + 2] = clamp255(b);
      }
    }

    // 2. 高斯模糊（2-pass 盒滤波近似）
    if (state.blur > 0) {
      fastBoxBlur(d, CANVAS_W, CANVAS_H, Math.max(1, Math.round(state.blur * 0.75)));
      fastBoxBlur(d, CANVAS_W, CANVAS_H, Math.max(1, Math.round(state.blur * 0.75)));
    }

    // 3. 1-bit Floyd-Steinberg 抖动
    if (channel === "dither") {
      applyDither(d, CANVAS_W, CANVAS_H);
    }

    // 4. 风格与卷积算子
    if (effect === "invert") {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
    } else if (effect === "posterize") {
      const levels = Math.max(2, Math.pow(2, state.posterizeBits));
      const step = 255 / (levels - 1);
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.round(Math.round((d[i] / 255) * (levels - 1)) * step);
        d[i + 1] = Math.round(Math.round((d[i + 1] / 255) * (levels - 1)) * step);
        d[i + 2] = Math.round(Math.round((d[i + 2] / 255) * (levels - 1)) * step);
      }
    } else if (effect === "solarize") {
      const th = state.solarizeThreshold;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i] >= th ? 255 - d[i] : d[i];
        d[i + 1] = d[i + 1] >= th ? 255 - d[i + 1] : d[i + 1];
        d[i + 2] = d[i + 2] >= th ? 255 - d[i + 2] : d[i + 2];
      }
    } else if (effect === "edges") {
      applyKernel3x3(d, CANVAS_W, CANVAS_H, [-1, -1, -1, -1, 8, -1, -1, -1, -1], 0);
    } else if (effect === "emboss") {
      applyKernel3x3(d, CANVAS_W, CANVAS_H, [-1, -1, 0, -1, 0, 1, 0, 1, 1], 128);
    }

    outCtx.putImageData(frame, 0, 0);

    // 5. 像素化 NEAREST
    if (effect === "pixelate") {
      const block = Math.max(4, state.pixelBlock);
      const sw = Math.max(1, Math.round(CANVAS_W / block));
      const sh = Math.max(1, Math.round(CANVAS_H / block));
      const tiny = document.createElement("canvas");
      tiny.width = sw;
      tiny.height = sh;
      const tCtx = tiny.getContext("2d");
      if (tCtx) {
        tCtx.drawImage(outCanvas, 0, 0, sw, sh);
        outCtx.imageSmoothingEnabled = false;
        outCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        outCtx.drawImage(tiny, 0, 0, sw, sh, 0, 0, CANVAS_W, CANVAS_H);
        outCtx.imageSmoothingEnabled = true;
      }
    }

    // 6. 统计实时 RGB 直方图
    const finalData =
      effect === "pixelate" ? outCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data : d;
    const rBins = new Uint32Array(256);
    const gBins = new Uint32Array(256);
    const bBins = new Uint32Array(256);
    for (let i = 0; i < finalData.length; i += 16) {
      rBins[finalData[i]]++;
      gBins[finalData[i + 1]]++;
      bBins[finalData[i + 2]]++;
    }
    drawHistogram(histCanvasRef.current, rBins, gBins, bBins);
    setRenderMs(Math.round((performance.now() - t0) * 10) / 10);
  }, [imgReady, state]);

  useEffect(() => {
    renderPipeline();
  }, [renderPipeline]);

  const pythonCode = useMemo(() => generatePythonCode(state, exportFmt), [state, exportFmt]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setCustomSrc(url);
    setCustomName(file.name);
  };

  const handleExport = () => {
    const canvas = outCanvasRef.current;
    if (!canvas) return;
    const mime = `image/${exportFmt}`;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `pillow-lab.${exportFmt === "jpeg" ? "jpg" : exportFmt}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      mime,
      exportFmt === "png" ? undefined : 0.9,
    );
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pythonCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板受限环境
    }
  };

  const moveSplit = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    setSplitPos(pct);
  };

  return (
    <div className="space-y-6">
      {/* 顶部样图选择 + 上传 + 分屏控制 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C313B] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-[family-name:var(--font-mono)] text-xs text-[#A3AAB4]">
            底图：
          </span>
          {SAMPLES.map((s, idx) => {
            const active = !customSrc && idx === sampleIdx;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCustomSrc(null);
                  setCustomName(null);
                  setSampleIdx(idx);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#F3F0EA] text-[#111315]"
                    : "bg-[#1A1D22] text-[#A3AAB4] border border-[#2C313B] hover:text-[#F3F0EA]"
                }`}
              >
                {s.label}
              </button>
            );
          })}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-[#464E5C] bg-[#1A1D22] px-3 py-1.5 text-xs font-medium text-[#E6E9EE] transition-colors hover:border-[#7CB7FF]"
          >
            <Upload className="h-3.5 w-3.5" />
            {customName ? `已选：${customName.slice(0, 12)}` : "上传本地图片"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={splitMode}
            onClick={() => setSplitMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              splitMode
                ? "border-[#D94626] bg-[#D94626]/15 text-[#FFB4A3]"
                : "border-[#2C313B] bg-[#1A1D22] text-[#A3AAB4] hover:text-[#F3F0EA]"
            }`}
          >
            <SplitSquareHorizontal className="h-3.5 w-3.5" />
            {splitMode ? "分屏对比中" : "开启分屏"}
          </button>
          <button
            type="button"
            onClick={() => setState(DEFAULT_STATE)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2C313B] bg-[#1A1D22] px-3 py-1.5 text-xs font-medium text-[#A3AAB4] transition-colors hover:text-[#F3F0EA]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置管线
          </button>
        </div>
      </div>

      {/* 主体：左侧画布 + 右侧参数控制 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* 左侧灯箱画布与同步 Python 代码 */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div
            ref={stageRef}
            onPointerDown={(e) => {
              if (!splitMode) return;
              setDraggingSplit(true);
              moveSplit(e.clientX);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!splitMode || !draggingSplit) return;
              moveSplit(e.clientX);
            }}
            onPointerUp={() => setDraggingSplit(false)}
            className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#2C313B] bg-[#0B0D0F] select-none ${
              splitMode ? "cursor-ew-resize touch-none" : ""
            }`}
          >
            {/* 处理后输出画布 */}
            <canvas
              ref={outCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="absolute inset-0 h-full w-full object-cover"
              aria-label="经过图像处理管线后的实时输出"
            />

            {/* 原图对比覆盖层（按 splitPos 裁切左侧） */}
            <canvas
              ref={origCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{
                display: splitMode ? "block" : "none",
                clipPath: `inset(0 ${100 - splitPos}% 0 0)`,
              }}
              aria-hidden="true"
            />

            {/* 分屏角标 */}
            {splitMode && (
              <>
                <span className="pointer-events-none absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#F3F0EA]">
                  原图 Before
                </span>
                <span className="pointer-events-none absolute right-3 top-3 rounded bg-[#1D5FA7]/90 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-white">
                  Pillow 管线 After
                </span>
                {/* 朱砂红分屏滑线 */}
                <div
                  className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#D94626] shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                  style={{ left: `${splitPos}%` }}
                >
                  <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#D94626] text-white shadow-lg">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                </div>
              </>
            )}

            <div className="pointer-events-none absolute bottom-3 right-3 rounded bg-black/70 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#A3AAB4] tabular">
              {CANVAS_W}×{CANVAS_H}px · {renderMs} ms
            </div>
          </div>

          {/* 实时同步生成的 Pillow 13.0.0 Python 代码 */}
          <div className="overflow-hidden rounded-xl border border-[#2C313B] bg-[#0B0D0F]">
            <div className="flex items-center justify-between gap-2 border-b border-[#232730] bg-[#16191F] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate font-[family-name:var(--font-mono)] text-xs text-[#E6E9EE]">
                  pipeline.py
                </span>
                <span className="hidden shrink-0 whitespace-nowrap rounded bg-[#22262D] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#A3AAB4] sm:inline-block">
                  同步生成 · Pillow 13.0
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded bg-[#22262D] px-2.5 py-1 text-xs font-medium text-[#E6E9EE] transition-colors hover:bg-[#1D5FA7]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8FD4A4]" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    复制代码
                  </>
                )}
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto p-4">
              <PythonCode code={pythonCode} />
            </div>
          </div>
        </div>

        {/* 右侧控制面板 + 实时直方图 */}
        <div className="min-w-0 space-y-5 rounded-xl border border-[#2C313B] bg-[#1A1D22] p-4 sm:p-5 lg:col-span-5">
          {/* 实时 RGB 直方图 */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#F3F0EA]">
                实时直方图 <span className="font-[family-name:var(--font-mono)] text-[#86909E]">im.histogram()</span>
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A3AAB4]">
                0 — 255
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border border-[#2C313B] bg-[#111315] p-2">
              <canvas
                ref={histCanvasRef}
                width={380}
                height={84}
                className="h-[84px] w-full"
                aria-label="当前处理图像的 RGB 三通道直方图"
              />
            </div>
          </div>

          {/* 色彩模式 / 通道 */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#E6E9EE]">色彩空间与通道</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="色彩通道模式">
              {CHANNELS.map((c) => {
                const active = state.channel === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update("channel", c.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#1D5FA7] text-white"
                        : "bg-[#22262D] text-[#B7BFC9] hover:bg-[#2B313B] hover:text-white"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 增强与滤波滑块 */}
          <div className="space-y-3.5 border-t border-[#2C313B] pt-4">
            <p className="text-xs font-medium text-[#E6E9EE]">增强与高斯滤波</p>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A3AAB4]">
                <label htmlFor="lab-blur">高斯模糊 (GaussianBlur)</label>
                <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA] tabular">
                  r = {state.blur}
                </span>
              </div>
              <input
                id="lab-blur"
                type="range"
                min={0}
                max={14}
                step={1}
                value={state.blur}
                onChange={(e) => update("blur", Number(e.target.value))}
                className="optics-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A3AAB4]">
                <label htmlFor="lab-contrast">对比度 (Contrast)</label>
                <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA] tabular">
                  {state.contrast.toFixed(2)}×
                </span>
              </div>
              <input
                id="lab-contrast"
                type="range"
                min={0.4}
                max={2}
                step={0.05}
                value={state.contrast}
                onChange={(e) => update("contrast", Number(e.target.value))}
                className="optics-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A3AAB4]">
                <label htmlFor="lab-brightness">亮度 (Brightness)</label>
                <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA] tabular">
                  {state.brightness.toFixed(2)}×
                </span>
              </div>
              <input
                id="lab-brightness"
                type="range"
                min={0.5}
                max={1.6}
                step={0.05}
                value={state.brightness}
                onChange={(e) => update("brightness", Number(e.target.value))}
                className="optics-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A3AAB4]">
                <label htmlFor="lab-color">饱和度 (Color)</label>
                <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA] tabular">
                  {state.color.toFixed(2)}×
                </span>
              </div>
              <input
                id="lab-color"
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={state.color}
                onChange={(e) => update("color", Number(e.target.value))}
                className="optics-slider"
              />
            </div>
          </div>

          {/* 风格与像素算子 */}
          <div className="space-y-3 border-t border-[#2C313B] pt-4">
            <p className="text-xs font-medium text-[#E6E9EE]">风格算子与卷积核</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="风格算子">
              {EFFECTS.map((ef) => {
                const active = state.effect === ef.id;
                return (
                  <button
                    key={ef.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update("effect", ef.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#D94626] text-white"
                        : "bg-[#22262D] text-[#B7BFC9] hover:bg-[#2B313B] hover:text-white"
                    }`}
                  >
                    {ef.label}
                  </button>
                );
              })}
            </div>

            {state.effect === "posterize" && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#A3AAB4]">
                  <label htmlFor="lab-bits">量化位深 (bits)</label>
                  <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA]">
                    {state.posterizeBits} bit
                  </span>
                </div>
                <input
                  id="lab-bits"
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={state.posterizeBits}
                  onChange={(e) => update("posterizeBits", Number(e.target.value))}
                  className="optics-slider"
                />
              </div>
            )}

            {state.effect === "solarize" && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#A3AAB4]">
                  <label htmlFor="lab-solar">过曝阈值 (threshold)</label>
                  <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA]">
                    {state.solarizeThreshold}
                  </span>
                </div>
                <input
                  id="lab-solar"
                  type="range"
                  min={16}
                  max={240}
                  step={4}
                  value={state.solarizeThreshold}
                  onChange={(e) => update("solarizeThreshold", Number(e.target.value))}
                  className="optics-slider"
                />
              </div>
            )}

            {state.effect === "pixelate" && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#A3AAB4]">
                  <label htmlFor="lab-pix">像素块大小</label>
                  <span className="font-[family-name:var(--font-mono)] text-[#F3F0EA]">
                    {state.pixelBlock}px
                  </span>
                </div>
                <input
                  id="lab-pix"
                  type="range"
                  min={6}
                  max={36}
                  step={2}
                  value={state.pixelBlock}
                  onChange={(e) => update("pixelBlock", Number(e.target.value))}
                  className="optics-slider"
                />
              </div>
            )}
          </div>

          {/* 几何变换 */}
          <div className="border-t border-[#2C313B] pt-4">
            <p className="mb-2 text-xs font-medium text-[#E6E9EE]">几何变换</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                aria-pressed={state.mirror}
                onClick={() => update("mirror", !state.mirror)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                  state.mirror
                    ? "border-[#1D5FA7] bg-[#1D5FA7]/20 text-white"
                    : "border-[#2C313B] bg-[#22262D] text-[#B7BFC9] hover:text-white"
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                镜像
              </button>
              <button
                type="button"
                aria-pressed={state.flip}
                onClick={() => update("flip", !state.flip)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                  state.flip
                    ? "border-[#1D5FA7] bg-[#1D5FA7]/20 text-white"
                    : "border-[#2C313B] bg-[#22262D] text-[#B7BFC9] hover:text-white"
                }`}
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
                翻转
              </button>
              <button
                type="button"
                onClick={() => update("rotate90", (state.rotate90 + 1) % 4)}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#2C313B] bg-[#22262D] px-2 py-2 text-xs font-medium text-[#B7BFC9] transition-colors hover:text-white"
              >
                <RotateCw className="h-3.5 w-3.5" />
                {state.rotate90 * 90}°
              </button>
            </div>
          </div>

          {/* 导出区 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#2C313B] pt-4">
            <div className="inline-flex rounded-md border border-[#2C313B] bg-[#111315] p-0.5">
              {(["png", "webp", "jpeg"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={exportFmt === fmt}
                  onClick={() => setExportFmt(fmt)}
                  className={`rounded px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                    exportFmt === fmt
                      ? "bg-[#2C313B] text-white"
                      : "text-[#A3AAB4] hover:text-white"
                  }`}
                >
                  {fmt === "jpeg" ? "jpg" : fmt}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleExport} className="btn-darkroom flex-1">
              <Download className="h-4 w-4" />
              导出 {exportFmt === "jpeg" ? "JPG" : exportFmt.toUpperCase()}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[#8D96A3]">
            全部运算在你的浏览器本地 Canvas 实时完成，上传的图片不会离开设备。上方同步生成的 Python 脚本可直接用 Pillow 13.0 复现。
          </p>
        </div>
      </div>
    </div>
  );
}
