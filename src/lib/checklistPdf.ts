// Generates a valid, clean PDF-1.4 document with the Import Checklist for LFM Solutions
function sanitizePdfText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '-');
}

export function downloadChecklistPdf() {
  const lines: { text: string; size: number; bold?: boolean; gap?: number }[] = [
    { text: 'Checklist de Importacao', size: 18, bold: true, gap: 22 },
    { text: 'LFM Solutions - Maputo, Mocambique', size: 11, bold: true, gap: 18 },
    {
      text: 'Use este checklist para preparar a sua importacao da Africa do Sul para Mocambique -',
      size: 10,
      gap: 13,
    },
    { text: 'basta enviar uma mensagem no WhatsApp +258 84 612 7536.', size: 10, gap: 20 },

    { text: 'Particulares (Para importacoes pessoais)', size: 12, bold: true, gap: 16 },
    { text: '  [ ] BI ou Passaporte valido', size: 10, gap: 14 },
    { text: '  [ ] NUIT (Numero Unico de Identificacao Tributaria)', size: 10, gap: 14 },
    { text: '  [ ] Comprovativo de morada', size: 10, gap: 14 },
    { text: '  [ ] Fatura proforma do fornecedor', size: 10, gap: 14 },
    { text: '  [ ] Descricao detalhada da mercadoria', size: 10, gap: 20 },

    { text: 'Empresas (Importacao corporativa e revenda)', size: 12, bold: true, gap: 16 },
    { text: '  [ ] Alvara de comerciante / certidao comercial', size: 10, gap: 14 },
    { text: '  [ ] NUIT da empresa', size: 10, gap: 14 },
    { text: '  [ ] BI do representante legal', size: 10, gap: 14 },
    { text: '  [ ] Fatura proforma assinada pelo fornecedor', size: 10, gap: 14 },
    { text: '  [ ] Packing list e Bill of Lading (B/L) ou AWB', size: 10, gap: 14 },
    { text: '  [ ] Licenca de importacao (quando aplicavel)', size: 10, gap: 20 },

    { text: 'Informacao que precisamos de si', size: 12, bold: true, gap: 16 },
    { text: '  [ ] Tipo de produto e quantidade', size: 10, gap: 14 },
    { text: '  [ ] Origem (Africa do Sul - Joanesburgo, Durban, Pretoria, etc.)', size: 10, gap: 14 },
    { text: '  [ ] Modal preferido (rodoviario expresso / aereo / maritimo)', size: 10, gap: 14 },
    { text: '  [ ] Cidade de entrega em Mocambique', size: 10, gap: 14 },
    { text: '  [ ] Prazo desejado', size: 10, gap: 24 },

    {
      text: 'Contacto: WhatsApp / Tel +258 84 612 7536 | Email: contato@lfmsolutions.co.mz',
      size: 9,
      bold: true,
      gap: 13,
    },
    {
      text: 'Endereco: Maputo, Mocambique',
      size: 9,
      gap: 14,
    },
  ];

  let y = 780;
  const contentOps: string[] = ['BT'];
  for (const line of lines) {
    const font = line.bold ? '/F2' : '/F1';
    const safe = sanitizePdfText(line.text).replace(/[()\\]/g, '\\$&');
    contentOps.push(`${font} ${line.size} Tf`);
    contentOps.push(`1 0 0 1 50 ${y} Tm`);
    contentOps.push(`(${safe}) Tj`);
    y -= line.gap || 14;
  }
  contentOps.push('ET');
  const streamContent = contentOps.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Checklist-Importacao-LFM-Solutions.pdf';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
