// The words a character says in a line of the chapter.
//
// The narration around them is left to the picture: only the words inside the
// quotation marks are spoken and only they are painted into the frame.

/**
 * The speech in a line: what is said, and whether the line carries narration
 * around the words (a line that is only speech is not a quotation).
 */
export function paintedWords(line) {
  if (!line) return null;
  const spans = line.text.match(/[“"]([^”"]+)[”"]/g);
  if (!spans) return null;
  const parts = spans.map((s) => s.replace(/^[“"]|[”"]$/g, '').trim()).filter(Boolean);
  if (!parts.length) return null;
  const narration = line.text.replace(/[“"][^”"]+[”"]/g, '').replace(/[“"]/g, '').trim();
  return { text: parts.join(' '), quoted: narration.length > 0 };
}
