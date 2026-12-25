import { useState } from "react";
import { Check, Copy, FileCode2 } from "lucide-react";
import { CODE_RECIPES } from "../data/pillow";
import PythonCode from "./PythonCode";

export default function CodeRecipes() {
  const [activeId, setActiveId] = useState(CODE_RECIPES[0].id);
  const [copied, setCopied] = useState(false);

  const recipe = CODE_RECIPES.find((r) => r.id === activeId) ?? CODE_RECIPES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recipe.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板受限环境
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2C313B] bg-[#111315] text-[#F3F0EA]">
      {/* 标签页栏 */}
      <div
        className="flex flex-wrap gap-1 border-b border-[#2C313B] bg-[#16191F] p-2"
        role="tablist"
        aria-label="Pillow 13.0 实战代码片段"
      >
        {CODE_RECIPES.map((r) => {
          const active = r.id === activeId;
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveId(r.id);
                setCopied(false);
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#1D5FA7] text-white"
                  : "text-[#A3AAB4] hover:bg-[#22262D] hover:text-white"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* 说明 + 复制头 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232730] px-5 py-4">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            {recipe.title}
          </h3>
          <p className="mt-1 text-sm text-[#A3AAB4]">{recipe.desc}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded bg-[#1A1D22] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#A3AAB4] sm:inline-flex">
            <FileCode2 className="h-3.5 w-3.5" />
            {recipe.filename}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#323946] bg-[#1A1D22] px-3 py-1.5 text-xs font-medium text-[#F3F0EA] transition-colors hover:border-[#7CB7FF]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#8FD4A4]" />
                已复制
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                复制脚本
              </>
            )}
          </button>
        </div>
      </div>

      {/* 代码正文 */}
      <div className="p-5 md:p-6">
        <PythonCode code={recipe.code} />
      </div>
    </div>
  );
}
