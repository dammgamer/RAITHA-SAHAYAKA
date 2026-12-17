import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportRatesProps {
  mandi: any;
  rows: any[];
  selectedCategory: string;
  searchQuery: string;
  lastSyncTime: string;
  trendSummary: {
    cropNameEn: string;
    timeframe: string;
    avgPrice: number;
    minPrice: number;
    maxPrice: number;
    totalArrivals: number;
  };
}

export function exportMarketRatesPdf({
  mandi,
  rows,
  selectedCategory,
  searchQuery,
  lastSyncTime,
  trendSummary,
}: ExportRatesProps) {
  const doc = new jsPDF();

  doc.setFillColor(6, 78, 59); // emerald-900
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAITHA SAHAYAKA - KARNATAKA APMC MANDI DESK', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Official Daily Market Rates Report | Mandi: ${mandi.nameEn} (${mandi.nameKn})`, 14, 23);

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')} | Sync Status: ${lastSyncTime}`, 14, 40);

  if (searchQuery || selectedCategory !== 'All') {
    doc.text(`Filters applied: Category: ${selectedCategory} ${searchQuery ? `| Search: "${searchQuery}"` : ''}`, 14, 46);
  }

  doc.setFillColor(240, 253, 244);
  doc.rect(14, 52, 182, 20, 'F');
  doc.setTextColor(6, 78, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Trend Summary (${trendSummary.cropNameEn} - ${trendSummary.timeframe}D):`, 18, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Avg: Rs.${trendSummary.avgPrice}/kg | Range: Rs.${trendSummary.minPrice} - Rs.${trendSummary.maxPrice}/kg | Arrivals: ${trendSummary.totalArrivals.toLocaleString()} qtl`, 18, 67);

  const tableHeaders = ['Crop Name (ಬೆಳೆ)', 'Category', 'Modal Rate (Rs/Qtl)', 'Modal (Rs/Kg)', 'Traded Range (Rs/Qtl)'];
  const tableData = rows.map((r) => [
    `${r.crop.en} (${r.crop.kn})`,
    r.crop.group,
    `Rs.${r.modalRateQtl.toLocaleString()}`,
    `Rs.${r.modalRateKg}`,
    `Rs.${(r.minRateKg * 100).toLocaleString()} - Rs.${(r.maxRateKg * 100).toLocaleString()}`,
  ]);

  autoTable(doc, {
    startY: 78,
    head: [tableHeaders],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [6, 78, 59], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount} - Raitha Sahayaka Karnataka Farmer Assistant & Mandi Desk`, 14, 290);
  }

  doc.save(`RaithaSahayaka_Market_Rates_${mandi.id}_${Date.now()}.pdf`);
}

export function exportNetRealisationPdf(report: any) {
  const doc = new jsPDF();
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAITHA SAHAYAKA - NET REALISATION & COST-BENEFIT REPORT', 14, 20);

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(11);
  doc.text(`Crop: ${report?.cropName || 'Tomato'} | Mandi: ${report?.mandiName || 'Kolar'} | Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 45);
  doc.text(`Estimated Yield: ${report?.yieldQuantity || 100} quintals | Expected Price: Rs.${report?.expectedPricePerQtl || 3500}/qtl`, 14, 53);
  doc.text(`Gross Revenue: Rs.${report?.grossRevenue?.toLocaleString() || '350,000'}`, 14, 61);
  doc.text(`Total Cultivation & Logistics Costs: Rs.${report?.totalCosts?.toLocaleString() || '120,000'}`, 14, 69);
  doc.text(`Net Realisation Profit: Rs.${report?.netProfit?.toLocaleString() || '230,000'} (ROI: ${report?.roi || '191'}%)`, 14, 77);

  doc.save(`RaithaSahayaka_Net_Realisation_${Date.now()}.pdf`);
}

export function exportPrecisionMlReportPdf(reportData: any) {
  const doc = new jsPDF();
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAITHA SAHAYAKA - PRECISION FARMING AI & ML REPORT', 14, 20);

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(11);
  doc.text(`District: ${reportData?.districtId || 'Kolar'} | Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 45);
  doc.text(`Soil NPK: N=${reportData?.nitrogen || 120}, P=${reportData?.phosphorus || 60}, K=${reportData?.potassium || 45}, pH=${reportData?.ph || 6.5}`, 14, 53);
  doc.text(`Estimated Yield: ${reportData?.estimatedYieldTons || 14} Tons | Projected Value: Rs.${reportData?.estimatedValueInr?.toLocaleString() || '350,000'}`, 14, 61);

  doc.save(`RaithaSahayaka_Precision_ML_Report_${Date.now()}.pdf`);
}
