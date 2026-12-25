import { useState } from "react";
import { COLOR_MODES } from "../data/pillow";
import PythonCode from "./PythonCode";

export default function ColorModes() {
  const [selected, setSelected] = useState("RGB");
  const active = COLOR_MODES.find((m) => m.mode === selected) ?? COLOR_MODES[3];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左侧模式矩阵选择器 */}
      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-5 lg:col-span-5 lg:grid-cols-2">
        {COLOR_MODES.map((m) => {
          const isCurrent = m.mode === selected;
          return (
            <button
              key={m.mode}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => setSelected(m.mode)}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                isCurrent
                  ? "border-[#1D5FA7] bg-[#1D5FA7] text-white shadow-[0_8px_20px_rgba(29,95,167,0.2)]"
                  : "border-[#E4DFD3] bg-white text-[#151618] hover:border-[#151618]"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-[family-name:var(--font-mono)] text-base font-semibold">
                  {m.mode}
                </span>
                <div className="flex gap-1" aria-hidden="true">
                  {m.bands.map((b) => (
                    <span
                      key={b.name}
                      className="h-2.5 w-2.5 rounded-full border border-white/40"
                      style={{ backgroundColor: b.color }}
                    />
                  ))}
                </div>
              </div>
              <span
                className={`mt-1 text-xs ${isCurrent ? "text-[#E6F0FA]" : "text-[#5E646E]"}`}
              >
                {m.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* 右侧通道结构解剖卡片 */}
      <div className="flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-[#D3CBB9] bg-white p-6 md:p-8 lg:col-span-7">
        <div className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E4DFD3] pb-4">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#1D5FA7]">
                im.mode == "{active.mode}"
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#151618] md:text-3xl">
                {active.title}
              </h3>
            </div>
            <div className="text-right font-[family-name:var(--font-mono)] text-xs text-[#4B5058]">
              <p>{active.bpp}</p>
              <p className="mt-0.5 text-[#5E646E]">范围：{active.range}</p>
            </div>
          </div>

          <p className="text-[15px] leading-relaxed text-[#4B5058]">{active.desc}</p>

          {/* 通道位深分布条 */}
          <div>
            <p className="mb-2.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[#5E646E]">
              通道位布局 · im.getbands() → ({active.bands.map((b) => `"${b.name.split(" ")[0]}"`).join(", ")})
            </p>
            <div className="flex gap-1.5">
              {active.bands.map((b) => (
                <div
                  key={b.name}
                  className="flex flex-1 flex-col justify-between rounded-lg p-3 text-white min-h-[76px]"
                  style={{ backgroundColor: b.color }}
                >
                  <span className="font-[family-name:var(--font-mono)] text-sm font-semibold">
                    {b.name}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] opacity-90">
                    {b.bits}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#4B5058]">
            <strong className="font-medium text-[#151618]">典型场景：</strong>
            {active.useCase}
          </p>
        </div>

        <div className="rounded-xl border border-[#2C313B] bg-[#111315] p-4">
          <PythonCode code={active.code} />
        </div>
      </div>
    </div>
  );
}
