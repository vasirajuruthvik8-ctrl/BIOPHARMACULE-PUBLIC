// Quotes a cell only when it needs it (contains a comma, quote, or newline),
// escaping any embedded quotes by doubling them -- the standard CSV rule.
function escapeCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function toCsv(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const lines = [headers.map(escapeCell).join(",")];
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCell(cell === null || cell === undefined ? "" : String(cell))).join(","));
  }
  // A leading BOM makes Excel (Windows) detect UTF-8 correctly instead of
  // mis-decoding accented characters -- harmless for every other consumer.
  return "﻿" + lines.join("\r\n");
}

export function csvResponse(filename: string, csv: string): Response {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
