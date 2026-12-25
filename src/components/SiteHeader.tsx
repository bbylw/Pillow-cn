import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { GithubMark } from "./GithubMark";
import { MOTIF_PATH, MOTIF_VIEWBOX } from "../data/motif";
import { PILLOW_META } from "../data/pillow";

const NAV_ITEMS = [
  { href: "#darkroom", label: "暗房演练场" },
  { href: "#capabilities", label: "核心能力" },
  { href: "#formats", label: "格式目录" },
  { href: "#release-13", label: "13.0 新特性" },
  { href: "#install", label: "安装指南" },
  { href: "#history", label: "沿革与社区" },
] as const;

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-[#F7F5F0]/90 backdrop-blur-md border-b border-[#E4DFD3] shadow-[0_1px_8px_rgba(21,22,24,0.04)]"
          : "bg-[#F7F5F0]/80 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        {/* 左侧品牌标识 */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 text-[#151618] transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D5FA7] text-[#F7F5F0] shadow-sm">
            <svg viewBox={MOTIF_VIEWBOX} className="h-5 w-5" aria-hidden="true">
              <path d={MOTIF_PATH} fill="currentColor" fillRule="evenodd" />
            </svg>
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
            Pillow
          </span>
          <span className="rounded bg-[#EFECE4] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-medium text-[#4B5058] border border-[#E4DFD3]">
            v{PILLOW_META.version}
          </span>
        </a>

        {/* 中部桌面端导航 */}
        <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-[#4B5058] transition-colors hover:bg-[#EFECE4] hover:text-[#151618]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* 右侧动作区 */}
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={PILLOW_META.links.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-md border border-[#E4DFD3] bg-white px-3 py-1.5 text-sm font-medium text-[#151618] transition-colors hover:border-[#151618] sm:inline-flex"
            aria-label="访问 GitHub 仓库"
          >
            <GithubMark className="h-4 w-4" />
            <span className="tabular">{PILLOW_META.stars}</span>
          </a>

          <a
            href="#install"
            className="hidden rounded-md bg-[#1D5FA7] px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#164B85] sm:inline-flex"
          >
            安装 Pillow
          </a>

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4DFD3] bg-white text-[#151618] lg:hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 移动端抽屉导航 */}
      {menuOpen && (
        <nav
          aria-label="移动端导航"
          className="border-t border-[#E4DFD3] bg-[#F7F5F0] px-5 py-4 lg:hidden"
        >
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#151618] hover:bg-[#EFECE4]"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-3 flex gap-2 border-t border-[#E4DFD3] pt-3">
            <a
              href={PILLOW_META.links.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1 !py-2.5 !text-sm"
            >
              <GithubMark className="h-4 w-4" />
              GitHub
            </a>
            <a
              href="#install"
              onClick={() => setMenuOpen(false)}
              className="btn-primary flex-1 !py-2.5 !text-sm"
            >
              安装 Pillow
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
