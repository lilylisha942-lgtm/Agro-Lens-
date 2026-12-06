import { jsPDF } from 'jspdf';
import type { ScanRecord } from '../types';

export function generateScanPdfReport(scan: ScanRecord, farmerName?: string) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  // Header Banner (Deep Olive #34483B)
  doc.setFillColor(52, 72, 59);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(250, 247, 241);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text('AgroLens AI', margin, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(241, 222, 209);
  doc.text('Intelligence for Agriculture  |  Field Diagnostic Report', margin, 23);

  doc.setFontSize(8.5);
  doc.text(`Report ID: ${scan.id}`, pageWidth - margin, 16, { align: 'right' });
  doc.text(new Date(scan.createdAt).toLocaleString(), pageWidth - margin, 23, { align: 'right' });

  y = 44;

  // Farmer & Scan Metadata Block
  doc.setFillColor(250, 247, 241);
  doc.setDrawColor(220, 214, 202);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setTextColor(38, 57, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('FARMER', margin + 5, y + 7);
  doc.text('SCAN CATEGORY', margin + 62, y + 7);
  doc.text('CONFIDENCE', margin + 115, y + 7);
  doc.text('CONDITION', margin + 148, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text((farmerName || 'Registered Farmer').slice(0, 26), margin + 5, y + 15);
  doc.text(scan.scanType === 'leaf' ? 'Crop Leaf Pathology' : 'Soil Surface Condition', margin + 62, y + 15);
  doc.text(`${scan.confidence.toFixed(1)}%`, margin + 115, y + 15);

  if (scan.status === 'healthy') {
    doc.setTextColor(52, 72, 59);
  } else {
    doc.setTextColor(168, 95, 67);
  }
  doc.setFont('helvetica', 'bold');
  doc.text(scan.status === 'healthy' ? 'Healthy' : 'Unhealthy / Attention', margin + 148, y + 15);

  y += 32;

  // Prediction Title + Optional Embedded Thumbnail
  const hasImage = Boolean(scan.imageThumbnail && scan.imageThumbnail.startsWith('data:image/'));
  const textColWidth = hasImage ? contentWidth - 48 : contentWidth;

  if (hasImage && scan.imageThumbnail) {
    try {
      const format = scan.imageThumbnail.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(scan.imageThumbnail, format, pageWidth - margin - 42, y, 42, 34);
    } catch {
      // Skip image embedding if malformed
    }
  }

  doc.setTextColor(38, 57, 46);
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(scan.displayLabel, textColWidth);
  doc.text(titleLines, margin, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 110, 102);
  doc.text(`Model Class: ${scan.predictedClass}`, margin, y + 5 + titleLines.length * 6);

  doc.setTextColor(38, 57, 46);
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(scan.summary || '', textColWidth);
  doc.text(summaryLines, margin, y + 12 + titleLines.length * 6);

  const usedTextHeight = 14 + titleLines.length * 6 + summaryLines.length * 4.5;
  y += Math.max(usedTextHeight, hasImage ? 40 : 28) + 4;

  const ensurePageSpace = (needed: number) => {
    if (y + needed > pageHeight - 24) {
      doc.addPage();
      y = 20;
    }
  };

  const renderSection = (heading: string, items: string[]) => {
    if (!items || items.length === 0) return;
    ensurePageSpace(20);
    doc.setDrawColor(225, 220, 210);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(189, 112, 82);
    doc.text(heading, margin, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(38, 57, 46);

    for (const item of items) {
      const wrapped = doc.splitTextToSize(`•  ${item}`, contentWidth - 4);
      ensurePageSpace(wrapped.length * 4.8 + 3);
      doc.text(wrapped, margin + 2, y);
      y += wrapped.length * 4.8 + 1.5;
    }
    y += 3;
  };

  renderSection('Observed & Typical Indicators', scan.symptoms);
  renderSection('Recommended Field Actions', scan.recommendations);
  renderSection('Preventive Measures', scan.preventiveMeasures);

  // Caution / Disclaimer Box
  ensurePageSpace(28);
  y += 2;
  doc.setFillColor(241, 222, 209);
  doc.roundedRect(margin, y, contentWidth, 20, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(168, 95, 67);
  doc.text('IMPORTANT AGRONOMIC DISCLAIMER', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(38, 57, 46);
  const disclaimerText =
    scan.cautionNote ||
    'AgroLens AI results are informational decision-support insights. Serious crop diseases, pesticide choices, or chemical soil amendments should always be confirmed with a certified agronomist or local agricultural extension officer.';
  const discLines = doc.splitTextToSize(disclaimerText, contentWidth - 8);
  doc.text(discLines, margin + 4, y + 11);

  const safeFileSlug = scan.predictedClass.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  doc.save(`AgroLens_Report_${safeFileSlug}_${scan.id.slice(-6)}.pdf`);
}
