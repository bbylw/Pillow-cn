import { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { asset } from "../lib/base";
import { RESAMPLING_KERNELS, type ResamplingKernel } from "../data/pillow";

export default function ResamplingCompare() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [leftId, setLeftId] = useState<ResamplingKernel["id"]>("bicubic");
  const [rightId, setRightId] = useState<ResamplingKernel["id"]>("mks2021");
  const [splitPos, setSplitPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const leftKernel = RESAMPLING_KERNELS.find((k) => k.id === leftId) ?? RESAMPLING_KERNELS[2];
  const rightKernel = RESAMPLING_KERNELS.find((k) => k.id === rightId) ?? RESAMPLING_KERNELS[5];

  const moveSplit = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSplitPos(Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D3CBB9] bg-white shadow-[0_12px_36px_rgba(21,22,24,0.05)]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 左侧 600% 像素级实拍对比舞台 */}
        <div className="min-w-0 lg:col-span-7">
          <div
            ref={stageRef}
            onPointerDown={(e) => {
              setDragging(true);
              moveSplit(e.clientX);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              moveSplit(e.clientX);
            }}
            onPointerUp={() => setDragging(false)}
            className="relative aspect-[636/480] w-full cursor-ew-resize select-none overflow-hidden bg-[#111315] touch-none"
            role="img"
            aria-label={`重采样对比：左侧 ${leftKernel.name}，右侧 ${rightKernel.name}`}
          >
            {/* 右侧算法底层 */}
            <img
              src={asset(`resampling/${rightKernel.id}.png`)}
              alt={`${rightKernel.name} 重采样输出`}
              draggable={false}
              className="pixelated absolute inset-0 h-full w-full object-cover"
            />
            {/* 左侧算法叠加层 */}
            <img
              src={asset(`resampling/${leftKernel.id}.png`)}
              alt={`${leftKernel.name} 重采样输出`}
              draggable={false}
              className="pixelated pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
            />

            {/* 角标 */}
            <div className="pointer-events-none absolute left-3 top-3 rounded bg-black/75 px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs text-white">
              {leftKernel.name}
            </div>
            <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded bg-[#1D5FA7]/92 px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs text-white">
              {rightKernel.name}
              {rightKernel.isNew && (
                <span className="rounded bg-white/20 px-1 py-0.5 text-[10px]">13.0 新</span>
              )}
            </div>

            {/* 朱砂红分屏滑线 */}
            <div
              className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#D94626]"
              style={{ left: `${splitPos}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#D94626] text-white shadow-lg">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
            </div>

            <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/70 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#E6E9EE]">
              Pillow 13.0.0 实算 · 106×80 → 6× NEAREST 无损放大
            </span>
          </div>
        </div>

        {/* 右侧算法切换与技术说明 */}
        <div className="flex flex-col justify-between gap-6 border-t border-[#E4DFD3] p-6 lg:col-span-5 lg:border-l lg:border-t-0">
          <div className="space-y-5">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#1D5FA7]">
                RESAMPLING · 600% 像素微距检视
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#151618]">
                真实重采样核对决
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5058]">
                同一块胶卷条码与细小印刷字裁切（384×288），由本机 Pillow 13.0.0 真实缩小至 106×80，再无损放大 6 倍。左右拖动滑杆，直击{" "}
                <strong className="text-[#151618]">MKS2013 / MKS2021</strong> 带来的清晰锐度。
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#4B5058]">左侧算法（Before）</p>
                <div className="flex flex-wrap gap-1.5">
                  {RESAMPLING_KERNELS.map((k) => (
                    <button
                      key={`l-${k.id}`}
                      type="button"
                      aria-pressed={leftId === k.id}
                      onClick={() => setLeftId(k.id)}
                      className={`rounded-md border px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                        leftId === k.id
                          ? "border-[#151618] bg-[#151618] text-white"
                          : "border-[#E4DFD3] bg-[#F7F5F0] text-[#4B5058] hover:border-[#151618]"
                      }`}
                    >
                      {k.name}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-[#5E646E]">{leftKernel.summary}</p>
              </div>

              <div className="border-t border-[#E4DFD3] pt-4">
                <p className="mb-1.5 text-xs font-medium text-[#4B5058]">右侧算法（After）</p>
                <div className="flex flex-wrap gap-1.5">
                  {RESAMPLING_KERNELS.map((k) => (
                    <button
                      key={`r-${k.id}`}
                      type="button"
                      aria-pressed={rightId === k.id}
                      onClick={() => setRightId(k.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                        rightId === k.id
                          ? "border-[#1D5FA7] bg-[#1D5FA7] text-white"
                          : "border-[#E4DFD3] bg-[#F7F5F0] text-[#4B5058] hover:border-[#1D5FA7]"
                      }`}
                    >
                      {k.name}
                      {k.isNew && <span className="text-[10px] opacity-85">新</span>}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-[#5E646E]">{rightKernel.summary}</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#111315] px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[#E6E9EE]">
            <span className="text-[#86909E]"># Pillow 13.0 调用</span>
            <br />
            im.thumbnail((800, 800), <span className="text-[#FFD479]">{rightKernel.api}</span>)
          </div>
        </div>
      </div>
    </div>
  );
}
