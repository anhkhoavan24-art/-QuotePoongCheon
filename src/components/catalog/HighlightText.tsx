import { normalizeVietnamese } from "@/lib/search";

type HighlightTextProps = {
  text: string;
  query?: string;
};

/**
 * Highlights search query tokens inside Vietnamese text (diacritic-insensitive).
 * Maps normalized match ranges cleanly back to original string indices.
 */
export function HighlightText({ text, query = "" }: HighlightTextProps) {
  const displayText = text ? text.normalize("NFC") : "";
  const tokens = normalizeVietnamese(query)
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  if (tokens.length === 0 || !displayText) {
    return <>{displayText}</>;
  }

  // Build normalized string alongside a map from normalized index -> original NFC char index
  const normChars: string[] = [];
  const origIndices: number[] = [];
  for (let i = 0; i < displayText.length; i++) {
    const ch = displayText[i];
    const folded = ch
      .replace(/[đĐ]/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    for (let j = 0; j < folded.length; j++) {
      normChars.push(folded[j]);
      origIndices.push(i);
    }
  }
  const foldedText = normChars.join("");

  // Mark matched original character positions
  const matched = new Array<boolean>(displayText.length).fill(false);
  for (const token of tokens) {
    let start = 0;
    while (start < foldedText.length) {
      const idx = foldedText.indexOf(token, start);
      if (idx === -1) break;
      for (let k = idx; k < idx + token.length; k++) {
        const origPos = origIndices[k];
        if (origPos !== undefined) matched[origPos] = true;
      }
      start = idx + token.length;
    }
  }

  const segments: { text: string; hit: boolean }[] = [];
  let cursor = 0;
  while (cursor < displayText.length) {
    const hit = matched[cursor];
    let end = cursor + 1;
    while (end < displayText.length && matched[end] === hit) end++;
    segments.push({ text: displayText.slice(cursor, end), hit });
    cursor = end;
  }

  if (segments.every((s) => !s.hit)) {
    return <>{displayText}</>;
  }

  return (
    <>
      {segments.map((seg, idx) =>
        seg.hit ? (
          <mark
            key={idx}
            className="rounded-xs bg-brand-accent/28 px-0.5 text-inherit"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  );
}
