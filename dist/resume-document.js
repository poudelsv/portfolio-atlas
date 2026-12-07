'use strict';

// Typesets the shared LaTeX reference layout into a text-based US Letter PDF.
function createResumePdf(rows) {
  const pageWidth = 612;
  const margin = 40;
  const right = pageWidth - margin;
  const navy = '0.059 0.176 0.322';
  const ink = '0.102 0.102 0.102';
  const dateInk = '0.2 0.2 0.2';
  const normal = 'F1';
  const bold = 'F2';
  const commands = [];
  const annotations = [];
  let top = 743;

  // Standard Helvetica metrics for printable ASCII, in thousandths of an em.
  const widths = {
    F1: [
      278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
      556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,
      1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,
      667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,
      333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,
      556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,
    ],
    F2: [
      278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,
      556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,
      975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,
      667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,
      333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,
      611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,
    ],
  };
  function plain(text) {
    return text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/[^ -~]/g, '');
  }
  function literal(text) {
    return text.replace(/[\\()]/g, '\\$&');
  }
  function measure(text, size, font = normal) {
    return Array.from(text, char => widths[font][char.charCodeAt(0) - 32])
      .reduce((sum, value) => sum + value, 0) * size / 1000;
  }
  function draw(text, x, size, font = normal, color = ink) {
    commands.push(`BT ${color} rg /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${top} Tm (${literal(text)}) Tj ET`);
  }
  function wrap(text, x, limit, size, firstX = x) {
    let line = '';
    let lineX = firstX;
    for (const word of text.split(' ')) {
      const candidate = line ? line + ' ' + word : word;
      if (line && measure(candidate, size) > limit - lineX) {
        draw(line, lineX, size);
        top -= 12;
        lineX = x;
        line = word;
      } else {
        line = candidate;
      }
    }
    draw(line, lineX, size);
    top -= 13;
  }

  for (const row of rows) {
    const text = plain(row.text);
    switch (row.style) {
      case 'name':
      case 'headline': {
        const isName = row.style === 'name';
        const size = isName ? 21 : 10;
        draw(text, (pageWidth - measure(text, size, bold)) / 2, size, bold, navy);
        top -= isName ? 18 : 15;
        break;
      }
      case 'contact': {
        const size = 7.5;
        const divider = '  |  ';
        let x = (pageWidth - measure(row.contacts.map(item => item.text).join(divider), size)) / 2;
        for (const [index, item] of row.contacts.entries()) {
          if (index) {
            draw(divider, x, size, normal, '0.54 0.54 0.54');
            x += measure(divider, size);
          }
          draw(item.text, x, size, normal, item.url ? navy : ink);
          const end = x + measure(item.text, size);
          if (item.url) {
            annotations.push(`<< /Type /Annot /Subtype /Link /Rect [${x.toFixed(2)} ${top - 2} ${end.toFixed(2)} ${top + 8}] /Border [0 0 0] /A << /S /URI /URI (${literal(item.url)}) >> >>`);
          }
          x = end;
        }
        top -= 10;
        break;
      }
      case 'heading':
        top -= 11;
        draw(text.toUpperCase(), margin, 10, bold, navy);
        commands.push(`${navy} RG 0.75 w ${margin} ${top - 4} m ${right} ${top - 4} l S`);
        top -= 17;
        break;
      case 'skill':
        draw(row.label, margin, 9.5, bold, navy);
        wrap(text, margin + 91, right, 9.5);
        break;
      case 'entry': {
        const size = 9.5;
        const date = plain(row.date ?? '');
        const dateX = right - measure(date, 8.5);
        const limit = date ? dateX - 12 : right;
        top -= 3;
        const entryTop = top;
        if (row.label) {
          const label = plain(row.label);
          draw(label, margin, size, bold);
          wrap('| ' + text, margin, limit, size, margin + measure(label, size, bold) + 5);
        } else {
          draw(text, margin, size, bold);
          top -= 13;
        }
        if (date) {
          // Emit the title and date in reading order even when the title wraps.
          const entryEnd = top;
          top = entryTop;
          draw(date, dateX, 8.5, normal, dateInk);
          top = entryEnd;
        }
        break;
      }
      case 'bullet':
        commands.push(`BT ${ink} rg /${normal} 8 Tf 1 0 0 1 ${margin + 2} ${top} Tm (\\225) Tj ET`);
        wrap(text, margin + 11, right, 9.5);
        break;
      default:
        wrap(text, margin, right, 9.5);
    }
  }
  if (top < 29) throw new Error('Résumé exceeds one page');

  const stream = commands.join('\n') + '\n';
  const linkRefs = annotations.map((_, index) => `${index + 8} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots [${linkRefs}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    '<< /Title (Saurav Poudel Resume) /Author (Saurav Poudel) >>',
    ...annotations,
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
