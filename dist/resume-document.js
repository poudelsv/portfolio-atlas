'use strict';

// A single US Letter page with standard PDF fonts and text in reading order.
function createResumePdf(rows) {
  const pageWidth = 612;
  const margin = 49;
  const styles = {
    name: { size: 25, font: 'F2', gap: 10 },
    title: { size: 11, font: 'F2', gap: 2 },
    heading: { size: 11, font: 'F2', before: 10, gap: 4 },
    body: { size: 10, font: 'F1', gap: 3 },
    bullet: { size: 10, font: 'F1', indent: 9, gap: 4 },
  };
  const commands = [];
  let top = 735;
  function plainText(text) {
    return text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/[^ -~]/g, '');
  }

  // Upper bounds for Helvetica glyph widths, in ems, keep lines within the margins.
  function width(text, size) {
    return Array.from(text, char => {
      if (/[MW@%&]/.test(char)) return 1.02;
      if (/[A-Zmw]/.test(char)) return 0.89;
      if (/[ ilI.,:;'!|]/.test(char)) return 0.36;
      return 0.68;
    }).reduce((sum, value) => sum + value, 0) * size;
  }

  function draw(text, x, y, style) {
    const escaped = text.replace(/[\\()]/g, '\\$&');
    commands.push(`BT /${style.font} ${style.size} Tf 1 0 0 1 ${x} ${y} Tm (${escaped}) Tj ET`);
  }

  for (const row of rows) {
    const style = styles[row.style];
    const indent = style.indent ?? 0;
    const x = margin + indent;
    const available = pageWidth - margin - x;
    let line = '';
    top -= style.before ?? 0;
    if (indent) draw('-', margin, top, style);
    for (const word of plainText(row.text).split(' ')) {
      const candidate = line ? line + ' ' + word : word;
      if (line && width(candidate, style.size) > available) {
        draw(line, x, top, style);
        top -= style.size + 3;
        line = word;
      } else {
        line = candidate;
      }
    }
    draw(line, x, top, style);
    top -= style.size + style.gap;
  }
  if (top < 37) throw new Error('Résumé exceeds one page');

  const stream = commands.join('\n') + '\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    '<< /Title (Saurav Poudel Resume) /Author (Saurav Poudel) >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([pdf], { type: 'application/pdf' });
}
