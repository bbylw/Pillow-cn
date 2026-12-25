import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Crosshair, Layers, ScanEye, Sparkles } from "lucide-react";
import { asset } from "../lib/base";
import { PILLOW_META } from "../data/pillow";

type LensMode = "pixels" | "edges" | "channels" | "quantize";

interface LensOption {
  id: LensMode;
  label: string;
  api: string;
  icon: typeof Crosshair;
}

const LENS_OPTIONS: readonly LensOption[] = [
  { id: "pixels", label: "12× 像素网格", api: "im.getpixel((x, y))", icon: Crosshair },
  { id: "edges", label: "边缘卷积", api: "im.filter(ImageFilter.FIND_EDGES)", icon: ScanEye },
  { id: "channels", label: "RGB 分色", api: "Image.merge('RGB', (r_shift, g, b_shift))", icon: Layers },
  { id: "quantize", label: "16 色量化", api: "im.quantize(colors=16)", icon: Sparkles },
];

const SRC_W = 960;
const SRC_H = 720;
const LENS_RADIUS = 84;

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function CopyInstallBar() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PILLOW_META.installCmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板受限环境
    }
  };

  return (
    <div className="flex w-full min-w-0 max-w-xl items-center justify-between gap-2 rounded-lg border border-[#D3CBB9] bg-[#151618] p-1.5 pl-3.5 text-[#F3F0EA] shadow-sm">
      <code className="min-w-0 flex-1 truncate font-[family-name:var(--font-mono)] text-xs sm:text-sm text-[#F3F0EA]">
        <span className="mr-1.5 select-none text-[#86909E]">$</span>
        {PILLOW_META.installCmd}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#242830] px-3 py-2 text-xs font-medium text-[#F3F0EA] transition-colors hover:bg-[#1D5FA7]"
        aria-label="复制安装命令"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#8FD4A4]" />
            已复制
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            复制
          </>
        )}
      </button>
    </div>
  );
}

export default function HeroStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const samplerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loupeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<LensMode>("pixels");
  // 默认落在三棱镜彩虹光谱上，让首屏静态一瞥就充满戏剧性
  const [pos, setPos] = useState({ nx: 0.42, ny: 0.42 });
  const [pixel, setPixel] = useState({ x: 403, y: 302, r: 96, g: 162, b: 196 });
  const [isLoaded, setIsLoaded] = useState(false);

  const baseSrc = asset("hero/optics-base.jpg");
  const overlaySrc =
    mode === "edges"
      ? asset("hero/optics-edges.jpg")
      : mode === "channels"
        ? asset("hero/optics-channels.jpg")
        : mode === "quantize"
          ? asset("hero/optics-quantize.jpg")
          : baseSrc;

  // 离屏读取光学主图像素数据
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = baseSrc;
    img.onload = () => {
      const canvas = samplerCanvasRef.current;
      if (!canvas) return;
      canvas.width = SRC_W;
      canvas.height = SRC_H;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, SRC_W, SRC_H);
      setIsLoaded(true);
    };
  }, [baseSrc]);

  // 更新坐标处的 RGB 值与 12x 像素放大镜画布
  const sampleAt = useCallback(
    (nx: number, ny: number) => {
      const sampler = samplerCanvasRef.current;
      if (!sampler || !isLoaded) return;
      const ctx = sampler.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const clampedX = Math.max(0, Math.min(SRC_W - 1, Math.round(nx * (SRC_W - 1))));
      const clampedY = Math.max(0, Math.min(SRC_H - 1, Math.round(ny * (SRC_H - 1))));
      const px = ctx.getImageData(clampedX, clampedY, 1, 1).data;
      setPixel({ x: clampedX, y: clampedY, r: px[0], g: px[1], b: px[2] });

      if (mode === "pixels" && loupeCanvasRef.current) {
        const lCanvas = loupeCanvasRef.current;
        const lCtx = lCanvas.getContext("2d");
        if (!lCtx) return;
        const d = LENS_RADIUS * 2;
        if (lCanvas.width !== d || lCanvas.height !== d) {
          lCanvas.width = d;
          lCanvas.height = d;
        }
        const cells = 13; // 13x13 像素视野，正中心第 7 格精准瞄准当前像素
        const half = Math.floor(cells / 2);
        const sx = Math.max(0, Math.min(SRC_W - cells, clampedX - half));
        const sy = Math.max(0, Math.min(SRC_H - cells, clampedY - half));

        lCtx.clearRect(0, 0, d, d);
        lCtx.imageSmoothingEnabled = false;
        lCtx.drawImage(sampler, sx, sy, cells, cells, 0, 0, d, d);

        // 精细像素网格线
        const step = d / cells;
        lCtx.strokeStyle = "rgba(255,255,255,0.28)";
        lCtx.lineWidth = 1;
        lCtx.beginPath();
        for (let i = 1; i < cells; i++) {
          const p = Math.round(i * step) + 0.5;
          lCtx.moveTo(p, 0);
          lCtx.lineTo(p, d);
          lCtx.moveTo(0, p);
          lCtx.lineTo(d, p);
        }
        lCtx.stroke();

        // 中心像素朱砂红取景框
        const cx = Math.floor(cells / 2) * step;
        lCtx.strokeStyle = "#D94626";
        lCtx.lineWidth = 2.5;
        lCtx.strokeRect(cx + 1, cx + 1, step - 2, step - 2);
      }
    },
    [isLoaded, mode],
  );

  useEffect(() => {
    sampleAt(pos.nx, pos.ny);
  }, [pos, sampleAt]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.04, Math.min(0.96, (e.clientY - rect.top) / rect.height));
    setPos({ nx, ny });
  };

  const activeOption = LENS_OPTIONS.find((o) => o.id === mode) ?? LENS_OPTIONS[0];
  const hex = rgbToHex(pixel.r, pixel.g, pixel.b);

  return (
    <div className="w-full min-w-0 space-y-3">
      {/* 模式切换栏 */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div
          className="flex max-w-full flex-wrap gap-1 rounded-lg border border-[#E4DFD3] bg-[#EFECE4] p-1"
          role="group"
          aria-label="光学放大镜模式"
        >
          {LENS_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = opt.id === mode;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-white text-[#151618] shadow-[0_1px_3px_rgba(21,22,24,0.1)]"
                    : "text-[#4B5058] hover:text-[#151618]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {opt.label}
              </button>
            );
          })}
        </div>
        <span className="hidden font-[family-name:var(--font-mono)] text-[11px] text-[#5E646E] sm:inline">
          移动指针检视光学图像
        </span>
      </div>

      {/* 主光学取景舞台 */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        className="group relative aspect-[4/3] w-full cursor-crosshair select-none overflow-hidden rounded-xl border border-[#D3CBB9] bg-[#EFECE4] shadow-[0_18px_48px_rgba(21,22,24,0.08)] touch-none"
        role="img"
        aria-label="光学棱镜静物摄影与可移动像素取景放大镜"
      >
        {/* 原始光学摄影层 */}
        <img
          src={baseSrc}
          alt="三棱镜在温暖档案纸上折射彩虹光谱、旁置蕨类叶片与黄铜光圈环"
          className="h-full w-full object-cover"
          draggable={false}
        />

        {/* 非像素模式下：使用 clip-path 透视真实 Pillow 13.0.0 渲染层 */}
        {mode !== "pixels" && (
          <img
            src={overlaySrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{
              clipPath: `circle(${LENS_RADIUS}px at ${pos.nx * 100}% ${pos.ny * 100}%)`,
            }}
          />
        )}

        {/* 光学圆形放大镜外圈 */}
        <div
          className="pointer-events-none absolute overflow-hidden rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(21,22,24,0.35),0_16px_36px_rgba(0,0,0,0.28)]"
          style={{
            width: `${LENS_RADIUS * 2}px`,
            height: `${LENS_RADIUS * 2}px`,
            left: `${pos.nx * 100}%`,
            top: `${pos.ny * 100}%`,
            transform: "translate(-50%, -50%)",
          }}
        >
          {mode === "pixels" && (
            <canvas
              ref={loupeCanvasRef}
              className="h-full w-full pixelated"
              aria-hidden="true"
            />
          )}
          {/* 非像素模式中心细十字准星 */}
          {mode !== "pixels" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-4 w-[1px] bg-[#D94626]/90" />
              <div className="absolute h-[1px] w-4 bg-[#D94626]/90" />
            </div>
          )}
        </div>

        {/* 隐藏采样画布 */}
        <canvas ref={samplerCanvasRef} className="hidden" aria-hidden="true" />
      </div>

      {/* 底部实时光学读数栏 */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4DFD3] bg-white px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3 font-[family-name:var(--font-mono)] text-[#151618] tabular">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-3.5 w-3.5 rounded-sm border border-black/15"
              style={{ backgroundColor: hex }}
              aria-hidden="true"
            />
            <strong>{hex}</strong>
          </span>
          <span className="text-[#4B5058]">
            xy({pixel.x}, {pixel.y})
          </span>
          <span className="hidden text-[#4B5058] sm:inline">
            RGB({pixel.r}, {pixel.g}, {pixel.b})
          </span>
        </div>
        <code className="max-w-full truncate rounded bg-[#EFECE4] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#1D5FA7]">
          {activeOption.api}
        </code>
      </div>
    </div>
  );
}
