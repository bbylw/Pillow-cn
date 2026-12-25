import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { INSTALL_PLATFORMS } from "../data/pillow";

export default function InstallMatrix() {
  const [activeId, setActiveId] = useState(INSTALL_PLATFORMS[0].id);
  const [copied, setCopied] = useState(false);

  const current = INSTALL_PLATFORMS.find((p) => p.id === activeId) ?? INSTALL_PLATFORMS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板受限环境
    }
  };

  return (
    <div className="space-y-4">
      {/* 平台切换标签 */}
      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="选择操作系统或包管理器"
      >
        {INSTALL_PLATFORMS.map((p) => {
          const active = p.id === activeId;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveId(p.id);
                setCopied(false);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[#1D5FA7] bg-[#1D5FA7] text-white"
                  : "border-[#E4DFD3] bg-white text-[#4B5058] hover:border-[#151618] hover:text-[#151618]"
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* 命令与说明 */}
      <div className="overflow-hidden rounded-2xl border border-[#D3CBB9] bg-white">
        <div className="border-b border-[#E4DFD3] px-5 py-4">
          <p className="text-sm leading-relaxed text-[#4B5058]">{current.summary}</p>
        </div>

        <div className="bg-[#111315] p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#A3AAB4]">
              <Terminal className="h-3.5 w-3.5" />
              {current.label}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded bg-[#22262D] px-2.5 py-1 text-xs font-medium text-[#F3F0EA] transition-colors hover:bg-[#1D5FA7]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#8FD4A4]" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  复制命令
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto font-[family-name:var(--font-mono)] text-sm leading-relaxed text-[#F3F0EA]">
            <code>{current.command}</code>
          </pre>
        </div>

        {current.extra && (
          <div className="border-t border-[#E4DFD3] bg-[#F7F5F0] px-5 py-3 text-xs text-[#4B5058]">
            {current.extra}
          </div>
        )}
      </div>
    </div>
  );
}
