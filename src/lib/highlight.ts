/**
 * 轻量、零依赖的 Python 代码语法分词器，用于 React JSX 安全渲染高亮代码。
 * 不使用 dangerouslySetInnerHTML，避免任何 HTML 注入风险。
 */

export type TokenKind = "plain" | "kw" | "fn" | "str" | "num" | "com" | "cls";

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  "from",
  "import",
  "as",
  "def",
  "return",
  "with",
  "for",
  "in",
  "if",
  "else",
  "elif",
  "True",
  "False",
  "None",
  "and",
  "or",
  "not",
  "lambda",
  "class",
  "try",
  "except",
  "pass",
]);

const BUILTIN_CLASSES = new Set([
  "Image",
  "ImageOps",
  "ImageFilter",
  "ImageEnhance",
  "ImageDraw",
  "ImageFont",
  "ImageCms",
  "ImageChops",
  "ImageSequence",
  "ExifTags",
  "Path",
  "ThreadPoolExecutor",
  "Resampling",
  "Palette",
  "Dither",
  "Quantize",
  "Transpose",
]);

const TOKEN_RE =
  /(#[^\n]*)|([furbFURB]?"""[\s\S]*?"""|[furbFURB]?'''[\s\S]*?'''|[furbFURB]?"(?:\\.|[^"\\])*"|[furbFURB]?'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*\())|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function tokenizePython(source: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  for (const match of source.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ kind: "plain", text: source.slice(lastIndex, start) });
    }
    const [full, comment, str, num, fnCall, ident] = match;
    if (comment) {
      tokens.push({ kind: "com", text: comment });
    } else if (str) {
      tokens.push({ kind: "str", text: str });
    } else if (num) {
      tokens.push({ kind: "num", text: num });
    } else if (fnCall) {
      if (KEYWORDS.has(fnCall)) {
        tokens.push({ kind: "kw", text: fnCall });
      } else if (BUILTIN_CLASSES.has(fnCall)) {
        tokens.push({ kind: "cls", text: fnCall });
      } else {
        tokens.push({ kind: "fn", text: fnCall });
      }
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        tokens.push({ kind: "kw", text: ident });
      } else if (BUILTIN_CLASSES.has(ident)) {
        tokens.push({ kind: "cls", text: ident });
      } else {
        tokens.push({ kind: "plain", text: ident });
      }
    } else {
      tokens.push({ kind: "plain", text: full });
    }
    lastIndex = start + full.length;
  }

  if (lastIndex < source.length) {
    tokens.push({ kind: "plain", text: source.slice(lastIndex) });
  }
  return tokens;
}
