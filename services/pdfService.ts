
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePDFFromElement = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  });
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
  
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(filename);
};

export const generateInvoicePDF = (invoice: any) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(37, 99, 235); // blue-600
  doc.text('AutoCare AI Workshop', 20, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Jalan Workshop Utama, Industrial Area', 20, 32);
  doc.text('50450 Kuala Lumpur, Malaysia', 20, 37);
  doc.text('Tel: +60 3-1234 5678 | Email: support@autocare.ai', 20, 42);
  
  doc.setFontSize(18);
  doc.setTextColor(0);
  doc.text('INVOICE', pageWidth - 20, 25, { align: 'right' });
  
  doc.setFontSize(10);
  doc.text(`Invoice #: ${invoice.id}`, pageWidth - 20, 32, { align: 'right' });
  doc.text(`Date: ${invoice.date}`, pageWidth - 20, 37, { align: 'right' });
  doc.text(`Status: ${invoice.status}`, pageWidth - 20, 42, { align: 'right' });

  // Divider
  doc.setDrawColor(220);
  doc.line(20, 50, pageWidth - 20, 50);
  
  // Bill To
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(invoice.customerName, 20, 67);
  doc.text('Customer ID: ' + (invoice.customerId || 'N/A'), 20, 72);
  
  // Table Header
  doc.setFillColor(248, 250, 252);
  doc.rect(20, 85, pageWidth - 40, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 25, 91.5);
  doc.text('Amount (RM)', pageWidth - 25, 91.5, { align: 'right' });
  
  // Table Content
  doc.setFont('helvetica', 'normal');
  doc.text(`Professional Service & Repair (${invoice.serviceId || 'Standard'})`, 25, 105);
  doc.text(invoice.amount.toFixed(2), pageWidth - 25, 105, { align: 'right' });
  
  // Summary
  doc.line(20, 120, pageWidth - 20, 120);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL AMOUNT', 120, 130);
  doc.setTextColor(22, 163, 74); // emerald-600
  doc.text(`RM ${invoice.amount.toFixed(2)}`, pageWidth - 25, 130, { align: 'right' });
  
  // Footer
  doc.setTextColor(150);
  doc.setFontSize(9);
  doc.text('Payment Method: ' + (invoice.paymentMethod || 'Not Specified'), 20, 145);
  doc.text('Thank you for choosing AutoCare AI for your vehicle needs.', pageWidth / 2, 280, { align: 'center' });
  
  doc.save(`${invoice.id}.pdf`);
};

export const generateServiceReportPDF = (record: any) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  doc.setFontSize(20);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text('Technical Service Report', 20, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Record ID: ${record.id}`, 20, 32);
  doc.text(`Vehicle: ${record.vehicle}`, 20, 37);
  doc.text(`Date: ${record.date}`, 20, 42);

  doc.setDrawColor(200);
  doc.line(20, 50, pageWidth - 20, 50);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0);
  doc.text('Findings & Maintenance Performed', 20, 60);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const splitReport = doc.splitTextToSize(record.technicalReport, pageWidth - 40);
  doc.text(splitReport, 20, 67);
  
  let currentY = 67 + (splitReport.length * 5) + 10;
  
  doc.setFont('helvetica', 'bold');
  doc.text('Parts & Materials', 20, currentY);
  currentY += 7;
  
  doc.setFont('helvetica', 'normal');
  record.partsUsed.forEach((part: any) => {
    doc.text(`- ${part.name} (x${part.quantity})`, 25, currentY);
    doc.text(`RM ${(part.cost * part.quantity).toFixed(2)}`, pageWidth - 25, currentY, { align: 'right' });
    currentY += 6;
  });
  
  currentY += 10;
  doc.setFont('helvetica', 'bold');
  doc.text('Cost Summary', 20, currentY);
  currentY += 7;
  doc.setFont('helvetica', 'normal');
  doc.text('Labor Cost', 25, currentY);
  doc.text(`RM ${record.laborCost.toFixed(2)}`, pageWidth - 25, currentY, { align: 'right' });
  currentY += 6;
  doc.setFont('helvetica', 'bold');
  doc.text('Total Service Fee', 25, currentY);
  doc.text(`RM ${record.totalCost.toFixed(2)}`, pageWidth - 25, currentY, { align: 'right' });

  doc.save(`Service_Report_${record.id}.pdf`);
};
