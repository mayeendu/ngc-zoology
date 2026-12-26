/** Escapes a value for calendar (RFC 5545) and contact (RFC 6350) files. */
export const escapeText = (value: string) =>
  value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** These files allow 75 bytes a line. Bangla letters take three bytes each. */
function fold(line: string): string {
  const lines: string[] = [];
  let current = "";
  for (const char of line) {
    if (Buffer.byteLength(current + char) > 75) {
      lines.push(current);
      current = " ";
    }
    current += char;
  }
  return [...lines, current].join("\r\n");
}

export const toLines = (lines: string[]) => lines.map(fold).join("\r\n") + "\r\n";
