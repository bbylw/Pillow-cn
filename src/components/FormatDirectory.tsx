import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { FORMATS, PILLOW_META, type FormatSupport } from "../data/pillow";

type FilterKey = "all" | FormatSupport;

const FILTERS: readonly { id: FilterKey; label: string; count: number }[] = [
  { id: "all", label: "全部格式", count: FORMATS.length },
  { id: "full", label: "完全支持 (读+写)", count: FORMATS.filter((f) => f.support === "full").length },
  { id: "read", label: "仅读取", count: FORMATS.filter((f) => f.support === "read").length },
  { id: "write", label: "仅写入", count: FORMATS.filter((f) => f.support === "write").length },
  { id: "identify", label: "仅识别", count: FORMATS.filter((f) => f.support === "identify").length },
];

const SUPPORT_META: Record<FormatSupport, { badge: string; cls: string }> = {
  full: {
    badge: "读 + 写",
    cls: "bg-[#E7F4ED] text-[#14623C] border-[#BBDCCB]",
  },
  read: {
    badge: "仅读取",
    cls: "bg-[#E9F1FA] text-[#164B85] border-[#C1D6EE]",
  },
  write: {
    badge: "仅写入",
    cls: "bg-[#FBF3DC] text-[#805800] border-[#E8D5A3]",
  },
  identify: {
    badge: "仅识别",
    cls: "bg-[#EFECE4] text-[#4B5058] border-[#D3CBB9]",
  },
};

export default function FormatDirectory() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMATS.filter((item) => {
      if (filter !== "all" && item.support !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.ext.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [filter, query]);

  return (
    <div className="space-y-6">
      {/* 筛选与搜索条 */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="按支持级别筛选格式">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#151618] bg-[#151618] text-white"
                    : "border-[#E4DFD3] bg-white text-[#4B5058] hover:border-[#151618] hover:text-[#151618]"
                }`}
              >
                {f.label}
                <span
                  className={`font-[family-name:var(--font-mono)] text-[11px] tabular ${
                    active ? "text-[#C5CCD6]" : "text-[#5E646E]"
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5058]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索格式、扩展名或特性…"
            aria-label="搜索图像格式"
            className="w-full rounded-lg border border-[#D3CBB9] bg-white py-2 pl-9 pr-8 text-sm text-[#151618] placeholder:text-[#5E646E] focus:border-[#1D5FA7] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="清空搜索"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5E646E] hover:text-[#151618]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 格式网格表 */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D3CBB9] bg-[#EFECE4]/50 px-6 py-12 text-center text-sm text-[#4B5058]">
          没有匹配“{query}”的图像格式，试试搜索 JPEG、PSD、动画 或 透明。
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((fmt) => {
            const meta = SUPPORT_META[fmt.support];
            return (
              <a
                key={fmt.name}
                href={`${PILLOW_META.links.formatsDoc}#${fmt.anchor}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-3 rounded-xl border border-[#E4DFD3] bg-white p-4 transition-all hover:border-[#1D5FA7] hover:shadow-[0_6px_18px_rgba(21,22,24,0.06)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-1 font-[family-name:var(--font-display)] text-base font-semibold text-[#151618] group-hover:text-[#1D5FA7]">
                        {fmt.name}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                      </h3>
                      <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#5E646E]">
                        {fmt.ext}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium ${meta.cls}`}
                    >
                      {meta.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4B5058]">{fmt.note}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {fmt.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#EFECE4] px-1.5 py-0.5 text-[11px] font-medium text-[#4B5058]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </a>
            );
          })}
        </div>
      )}

      <p className="text-xs text-[#5E646E]">
        当前显示 <span className="font-[family-name:var(--font-mono)] font-medium text-[#151618]">{visible.length}</span> / {FORMATS.length} 种格式，数据同步自上游{" "}
        <a
          href={PILLOW_META.links.formatsDoc}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1D5FA7] underline decoration-[#1D5FA7]/40 underline-offset-4 hover:decoration-[#1D5FA7]"
        >
          image-file-formats.rst
        </a>
        。
      </p>
    </div>
  );
}
