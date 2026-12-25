import { tokenizePython } from "../lib/highlight";

interface PythonCodeProps {
  code: string;
  className?: string;
}

export default function PythonCode({ code, className = "" }: PythonCodeProps) {
  const tokens = tokenizePython(code);

  return (
    <pre
      className={`overflow-x-auto font-[family-name:var(--font-mono)] text-[13px] leading-relaxed text-[#E6E9EE] ${className}`}
    >
      <code>
        {tokens.map((tok, i) => {
          if (tok.kind === "plain") return <span key={i}>{tok.text}</span>;
          return (
            <span key={i} className={`py-${tok.kind}`}>
              {tok.text}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
