const ESC = '\x1b[';

export const CODE = {
  reset: `${ESC}0m`,
  bold: `${ESC}1m`,
  dim: `${ESC}2m`,
  red: `${ESC}31m`,
  green: `${ESC}32m`,
  yellow: `${ESC}33m`,
  blue: `${ESC}34m`,
  magenta: `${ESC}35m`,
  cyan: `${ESC}36m`,
  white: `${ESC}37m`,
  gray: `${ESC}90m`,
};

export const reset = CODE.reset;
export const bold = CODE.bold;
export const dim = CODE.dim;
export const gray = CODE.gray;

export function paint(text: string, code: string): string {
  return `${code}${text}${CODE.reset}`;
}

export function stripAnsi(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\x1b\[[0-9;]*m/g, '');
}

const METHOD_COLORS: Record<string, string> = {
  GET: CODE.cyan,
  POST: CODE.green,
  PUT: CODE.yellow,
  PATCH: CODE.magenta,
  DELETE: CODE.red,
  OPTIONS: CODE.gray,
  HEAD: CODE.gray,
};

export function colorMethod(method: string): string {
  const code = METHOD_COLORS[method] ?? CODE.white;
  return paint(method.padEnd(6), `${CODE.bold}${code}`);
}

export function colorStatus(status: number): string {
  const code =
    status >= 500 ? CODE.red : status >= 400 ? CODE.yellow : status >= 300 ? CODE.cyan : CODE.green;
  return paint(String(status), `${CODE.bold}${code}`);
}

export function colorDuration(ms: number): string {
  const code = ms >= 1000 ? CODE.red : ms >= 300 ? CODE.yellow : CODE.gray;
  return paint(`${ms.toFixed(1)}ms`, code);
}

// Emoji and other common "wide" symbols render as 2 terminal columns but count
// as 1 (or a surrogate pair) in JS string length, so a naive .length throws box
// alignment off whenever a line contains one.
const WIDE_CHAR = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/u;

function visualWidth(text: string): number {
  let width = 0;
  for (const char of stripAnsi(text)) {
    width += WIDE_CHAR.test(char) ? 2 : 1;
  }
  return width;
}

/** Draws a rounded ANSI box around the given (already-colored) lines, sized to fit them. */
export function box(lines: string[], borderCode: string = CODE.green): string {
  const width = Math.max(...lines.map(visualWidth)) + 2;
  const top = `${borderCode}╭${'─'.repeat(width)}╮${CODE.reset}`;
  const bottom = `${borderCode}╰${'─'.repeat(width)}╯${CODE.reset}`;
  const body = lines.map((l) => {
    const pad = width - visualWidth(l) - 1;
    return `${borderCode}│${CODE.reset} ${l}${' '.repeat(pad)}${borderCode}│${CODE.reset}`;
  });
  return [top, ...body, bottom].join('\n');
}
