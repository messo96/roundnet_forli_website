import React from 'react';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-emerald-700 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-900"
        >
          {linkMatch[1]}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[13px] font-semibold text-slate-900"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function RichTextRenderer({ content }: { content: string }) {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-700">
      {blocks.map((block, idx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        const hasBullets = lines.some((l) => l.startsWith('- ') || l.startsWith('• '));

        if (hasBullets) {
          const introLines: string[] = [];
          const bulletLines: string[] = [];
          for (const l of lines) {
            if (l.startsWith('- ') || l.startsWith('• ')) {
              bulletLines.push(l.slice(2));
            } else if (bulletLines.length === 0) {
              introLines.push(l);
            } else {
              bulletLines[bulletLines.length - 1] += ` ${l}`;
            }
          }

          return (
            <div key={idx} className="space-y-2.5">
              {introLines.length > 0 && (
                <p>{renderInlineFormatting(introLines.join(' '))}</p>
              )}
              <ul className="space-y-2 pl-1">
                {bulletLines.map((line, li) => (
                  <li key={li} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>{renderInlineFormatting(line)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        if (block.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="border-l-4 border-emerald-500 bg-emerald-50/75 px-4 py-3 rounded-r-2xl italic text-slate-800"
            >
              {renderInlineFormatting(block.slice(2))}
            </blockquote>
          );
        }

        if (block.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-display text-lg font-bold text-slate-950 pt-1">
              {renderInlineFormatting(block.slice(4))}
            </h4>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInlineFormatting(block)}
          </p>
        );
      })}
    </div>
  );
}
