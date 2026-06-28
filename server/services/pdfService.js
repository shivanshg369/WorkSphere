const PDFDocument = require('pdfkit');

/**
 * Generates a PDF payslip for an employee's payroll record.
 * Returns a Buffer containing the PDF data.
 */
const generatePayslipPDF = async (payrollData, employeeData, userData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: `Payslip - ${userData.name} - ${payrollData.month}/${payrollData.year}`,
          Author: 'WorkSphere',
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const primaryColor = '#2563EB';
      const grayColor = '#6B7280';
      const darkColor = '#111827';

      // ---- Header ----
      doc
        .fontSize(24)
        .fillColor(primaryColor)
        .text('WorkSphere', 50, 50);

      doc
        .fontSize(10)
        .fillColor(grayColor)
        .text('Enterprise Employee Management', 50, 78);

      doc
        .moveTo(50, 100)
        .lineTo(545, 100)
        .strokeColor(primaryColor)
        .lineWidth(2)
        .stroke();

      // ---- Payslip Title ----
      doc
        .fontSize(18)
        .fillColor(darkColor)
        .text('PAYSLIP', 50, 120, { align: 'center' });

      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ];
      const monthName = monthNames[payrollData.month - 1];

      doc
        .fontSize(12)
        .fillColor(grayColor)
        .text(`${monthName} ${payrollData.year}`, 50, 145, { align: 'center' });

      // ---- Employee Details ----
      let y = 180;

      doc.fontSize(13).fillColor(primaryColor).text('Employee Details', 50, y);
      y += 25;

      const detailPairs = [
        ['Employee Name', userData.name],
        ['Employee Code', employeeData.employeeCode],
        ['Designation', employeeData.designation],
        ['Department', employeeData.department?.name || 'N/A'],
        ['Payment Date', payrollData.paymentDate
          ? new Date(payrollData.paymentDate).toLocaleDateString('en-IN')
          : 'Pending'],
      ];

      detailPairs.forEach(([label, value]) => {
        doc.fontSize(10).fillColor(grayColor).text(label, 50, y);
        doc.fontSize(10).fillColor(darkColor).text(value || 'N/A', 200, y);
        y += 18;
      });

      y += 10;

      // ---- Earnings ----
      doc
        .moveTo(50, y)
        .lineTo(545, y)
        .strokeColor('#E5E7EB')
        .lineWidth(1)
        .stroke();
      y += 15;

      doc.fontSize(13).fillColor(primaryColor).text('Earnings', 50, y);
      doc.fontSize(13).fillColor(primaryColor).text('Amount (₹)', 420, y, { width: 125, align: 'right' });
      y += 25;

      const earnings = [
        ['Basic Salary', payrollData.basicSalary],
        ['HRA', payrollData.allowances?.hra || 0],
        ['Transport Allowance', payrollData.allowances?.transport || 0],
        ['Medical Allowance', payrollData.allowances?.medical || 0],
        ['Other Allowances', payrollData.allowances?.other || 0],
        ['Bonus', payrollData.bonus || 0],
      ];

      let totalEarnings = 0;
      earnings.forEach(([label, amount]) => {
        doc.fontSize(10).fillColor(darkColor).text(label, 50, y);
        doc.fontSize(10).fillColor(darkColor).text(
          formatCurrency(amount), 420, y, { width: 125, align: 'right' }
        );
        totalEarnings += amount;
        y += 18;
      });

      y += 5;

      // ---- Deductions ----
      doc
        .moveTo(50, y)
        .lineTo(545, y)
        .strokeColor('#E5E7EB')
        .lineWidth(1)
        .stroke();
      y += 15;

      doc.fontSize(13).fillColor('#DC2626').text('Deductions', 50, y);
      doc.fontSize(13).fillColor('#DC2626').text('Amount (₹)', 420, y, { width: 125, align: 'right' });
      y += 25;

      const deductions = [
        ['Tax', payrollData.deductions?.tax || 0],
        ['Provident Fund', payrollData.deductions?.pf || 0],
        ['Insurance', payrollData.deductions?.insurance || 0],
        ['Other Deductions', payrollData.deductions?.other || 0],
      ];

      let totalDeductions = 0;
      deductions.forEach(([label, amount]) => {
        doc.fontSize(10).fillColor(darkColor).text(label, 50, y);
        doc.fontSize(10).fillColor('#DC2626').text(
          `- ${formatCurrency(amount)}`, 420, y, { width: 125, align: 'right' }
        );
        totalDeductions += amount;
        y += 18;
      });

      y += 10;

      // ---- Summary ----
      doc
        .moveTo(50, y)
        .lineTo(545, y)
        .strokeColor(primaryColor)
        .lineWidth(2)
        .stroke();
      y += 15;

      doc.fontSize(11).fillColor(darkColor).text('Total Earnings', 50, y);
      doc.fontSize(11).fillColor(darkColor).text(
        formatCurrency(totalEarnings), 420, y, { width: 125, align: 'right' }
      );
      y += 20;

      doc.fontSize(11).fillColor('#DC2626').text('Total Deductions', 50, y);
      doc.fontSize(11).fillColor('#DC2626').text(
        `- ${formatCurrency(totalDeductions)}`, 420, y, { width: 125, align: 'right' }
      );
      y += 25;

      doc
        .rect(50, y, 495, 35)
        .fillColor(primaryColor)
        .fill();

      doc
        .fontSize(14)
        .fillColor('#FFFFFF')
        .text('Net Salary', 65, y + 10);

      doc
        .fontSize(14)
        .fillColor('#FFFFFF')
        .text(`₹ ${formatCurrency(payrollData.netSalary)}`, 420, y + 10, {
          width: 110,
          align: 'right',
        });

      y += 55;

      // ---- Footer ----
      doc
        .fontSize(9)
        .fillColor(grayColor)
        .text(
          'This is a computer-generated payslip and does not require a signature.',
          50,
          y,
          { align: 'center' }
        );

      doc
        .fontSize(9)
        .fillColor(grayColor)
        .text(
          `Generated by WorkSphere on ${new Date().toLocaleDateString('en-IN')}`,
          50,
          y + 15,
          { align: 'center' }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Formats a number to Indian currency format.
 */
function formatCurrency(amount) {
  return Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

module.exports = { generatePayslipPDF };
