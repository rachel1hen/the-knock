// The film's type: the title card, the spoken lines in the picture, the
// end card. Drawn on a 2D canvas over the diorama, on the same pixel grid as
// the diorama itself, so the words sit in the picture rather than on top of
// it.
//
// Nothing is downloaded: the face is a serif the browser already has.

const SERIF = 'Georgia, "Times New Roman", Times, serif';
const INK = '#e6dcc6';
const INK_DIM = '#a99c84';

function wrap(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function tracked(ctx, text, x, y, spacing) {
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
  return cx - spacing - x;
}

/**
 * The card. `mode` is 'head' or 'tail'.
 */
export function drawCard(ctx, W, H, card, mode, k) {
  const fade = Math.min(1, k / 0.35);
  ctx.save();
  ctx.globalAlpha = fade;

  // the room behind the card: a band of the wall colour
  ctx.fillStyle = '#171410';
  ctx.fillRect(0, 0, W, H);

  const title = card.title;
  const sub = card.sub;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // the title, letterspaced and centred
  ctx.font = `600 ${Math.round(H * 0.115)}px ${SERIF}`;
  const titleW = ctx.measureText(title).width + title.length * 10;
  ctx.fillStyle = INK;
  ctx.shadowColor = 'rgba(0,0,0,.65)';
  ctx.shadowBlur = 26;
  tracked(ctx, title, (W - titleW) / 2, H * 0.5, 10);

  // a rule under it
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(230,220,198,.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 90, H * 0.5 + 34);
  ctx.lineTo(W * 0.5 + 90, H * 0.5 + 34);
  ctx.stroke();

  ctx.font = `italic 500 ${Math.round(H * 0.042)}px ${SERIF}`;
  ctx.fillStyle = INK_DIM;
  const subW = ctx.measureText(sub).width;
  ctx.fillText(sub, (W - subW) / 2, H * 0.5 + 74);

  if (mode === 'tail') {
    ctx.font = `500 ${Math.round(H * 0.024)}px ${SERIF}`;
    const credit = card.credits;
    const cw = ctx.measureText(credit).width;
    ctx.fillStyle = '#7f745f';
    ctx.fillText(credit, (W - cw) / 2, H * 0.82);
  }
  ctx.restore();
}

/**
 * A spoken line, in the picture, low and to the left, in italic.
 * `alpha` is how loud the words are on screen: they come in with the voice
 * and clear when the voice is done, so the picture and the sound agree.
 */
export function drawLine(ctx, W, H, text, alpha, quoted = false) {
  if (alpha <= 0.01) return;
  const size = text.length > 74 ? Math.round(H * 0.048) : Math.round(H * 0.058);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `italic 500 ${size}px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.shadowColor = 'rgba(0,0,0,.78)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 3;

  const maxWidth = W * 0.62;
  const lines = wrap(ctx, quoted ? `“${text}”` : text, maxWidth);
  const x = W * 0.085;
  let y = H * 0.9 - (lines.length - 1) * size * 1.18;
  for (const l of lines) {
    ctx.fillText(l, x, y);
    y += size * 1.18;
  }
  ctx.restore();
}

/**
 * A small mark, in the film's own face, that says the film can be stopped or
 * started. It belongs to the page, not to the film: the painted mp4 never
 * stops and has nothing to click.
 */
export function drawCue(ctx, W, H, text, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha * 0.7;
  ctx.font = `italic 500 ${Math.round(H * 0.024)}px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK_DIM;
  ctx.shadowColor = 'rgba(0,0,0,.78)';
  ctx.shadowBlur = 12;
  ctx.fillText(text, W * 0.93, H * 0.955);
  ctx.restore();
}

/**
 * A small mark, in the film's own face, that says the film is stopped. It
 * belongs to the page, not to the film: the painted mp4 never stops.
 */
export function drawPaused(ctx, W, H) {
  const h = Math.round(H * 0.032);
  const x = W * 0.94 - h;
  const y = H * 0.09;
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = INK_DIM;
  ctx.shadowColor = 'rgba(0,0,0,.78)';
  ctx.shadowBlur = 14;
  ctx.fillRect(x, y, Math.max(3, Math.round(h * 0.3)), h);
  ctx.fillRect(x + h * 0.55, y, Math.max(3, Math.round(h * 0.3)), h);
  ctx.font = `italic 500 ${h}px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('paused', x - h * 0.5, y + h);
  ctx.restore();
}

/** The credit line under the end card. */export function drawCredits(ctx, W, H, text, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `italic 500 ${Math.round(H * 0.022)}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8d8271';
  ctx.shadowColor = 'rgba(0,0,0,.7)';
  ctx.shadowBlur = 12;
  const w = ctx.measureText(text).width;
  ctx.fillText(text, (W - w) / 2, H * 0.88);
  ctx.restore();
}
