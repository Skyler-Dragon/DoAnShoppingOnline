const PDFDocument = require("pdfkit");

const PdfUtil = {
  // Tạo PDF cho đơn hàng
  generateOrderPDF(order, res) {
    try {
      const doc = new PDFDocument({
        bufferPages: true,
        font: "Helvetica"
      });

      const formatVND = (usd) => {
        const vnd = Math.round(usd * 26000);
        return vnd.toLocaleString('vi-VN') + 'VND';
      };

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=DonHang.pdf");
      
      console.log('📝 Setting up PDF stream...');
      console.log('📊 Piping PDF to response...');
      
      doc.pipe(res);

      doc.fontSize(16).text("HOA DON", 100, 50, { align: "center" });
      doc.fontSize(12).text("SHOPPING ONLINE", 100, 75, { align: "center" });
      
      doc.fontSize(10).text("THONG TIN DON HANG", 50, 110, { underline: true });
      doc.fontSize(9);
      doc.text("Ma don: " + (order._id || "N/A"), 50, 135);
      doc.text("Ngay: " + (order.cdate ? new Date(order.cdate).toLocaleDateString("vi-VN") : "N/A"), 50, 150);
      doc.text("Trang thai: " + (order.status || "Cho xu ly"), 50, 165);
      
      doc.fontSize(10).text("KHACH HANG", 50, 195, { underline: true });
      doc.fontSize(9);
      if (order.customer) {
        doc.text("Ten: " + (order.customer.name || "N/A"), 50, 215);
        doc.text("Dien thoai: " + (order.customer.phone || "N/A"), 50, 230);
      }
      
      doc.fontSize(10).text("SAN PHAM", 50, 260, { underline: true });
      doc.fontSize(9);
      let yPos = 280;
      
      if (order.items && order.items.length > 0) {
        order.items.forEach((item, index) => {
          const itemPrice = item.product?.price || 0;
          const itemQty = item.quantity || 0;
          const itemText = (index + 1) + ". " + (item.product?.name || "N/A") + 
                         " x" + itemQty + 
                         " = " + formatVND(itemPrice * itemQty);
          doc.text(itemText, 50, yPos);
          yPos += 15;
        });
      } else {
        doc.text("Khong co san pham", 50, yPos);
      }
      
      yPos += 10;
      doc.fontSize(10).text("TONG: " + formatVND(order.total || 0), 50, yPos, { bold: true });
      
      doc.end();
      console.log('✅ Order PDF sent to response stream');
      
    } catch (error) {
      console.error("❌ Loi tao PDF don hang:", error.message);
      console.error("   Stack:", error.stack);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: error.message });
      }
    }
  },

  // Tạo PDF cho hoá đơn
  generateInvoicePDF(invoice, res) {
    try {
      const doc = new PDFDocument({
        bufferPages: true,
        font: "Helvetica"
      });

      const formatVND = (usd) => {
        const vnd = Math.round(usd * 26000);
        return vnd.toLocaleString('vi-VN') + 'VND';
      };

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=HoaDonCuaBan.pdf");
      
      console.log('📝 Setting up Invoice PDF stream...');
      console.log('📊 Piping Invoice PDF to response...');
      
      doc.pipe(res);

      doc.fontSize(16).text("HOA DON", 100, 50, { align: "center" });
      doc.fontSize(12).text("SHOPPING ONLINE", 100, 75, { align: "center" });
      
      doc.fontSize(10).text("THONG TIN HOA DON", 50, 110, { underline: true });
      doc.fontSize(9);
      doc.text("Hoa don: " + (invoice.invoiceNo || "N/A"), 50, 135);
      doc.text("Ngay: " + (invoice.cdate ? new Date(invoice.cdate).toLocaleDateString("vi-VN") : "N/A"), 50, 150);
      doc.text("Trang thai: " + (invoice.status || "N/A"), 50, 165);
      
      doc.fontSize(10).text("KHACH HANG", 50, 195, { underline: true });
      doc.fontSize(9);
      if (invoice.customer) {
        doc.text("Ten: " + (invoice.customer.name || "N/A"), 50, 215);
        doc.text("Dien thoai: " + (invoice.customer.phone || "N/A"), 50, 230);
        doc.text("Email: " + (invoice.customer.email || "N/A"), 50, 245);
      } else {
        doc.text("Khong co thong tin", 50, 215);
      }
      
      doc.fontSize(10).text("SAN PHAM", 50, 275, { underline: true });
      doc.fontSize(9);
      let yPos = 295;
      
      if (invoice.items && invoice.items.length > 0) {
        invoice.items.forEach((item, index) => {
          const itemPrice = item.product?.price || 0;
          const itemQty = item.quantity || 0;
          const itemText = (index + 1) + ". " + (item.product?.name || "N/A") + 
                         " x" + itemQty + 
                         " = " + formatVND(itemPrice * itemQty);
          doc.text(itemText, 50, yPos);
          yPos += 15;
        });
      } else {
        doc.text("Khong co san pham", 50, yPos);
      }
      
      yPos += 10;
      doc.fontSize(9);
      doc.text("Tong: " + formatVND(invoice.subtotal || 0), 50, yPos);
      
      if (invoice.discount > 0) {
        yPos += 15;
        doc.text("Giam: -" + formatVND(invoice.discount), 50, yPos);
      }
      
      if (invoice.shippingFee > 0) {
        yPos += 15;
        doc.text("Van chuyen: " + formatVND(invoice.shippingFee), 50, yPos);
      }
      
      yPos += 20;
      doc.fontSize(11).text("TONG CONG: " + formatVND(invoice.total || 0), 50, yPos, { bold: true });
      
      doc.end();
      console.log('✅ Invoice PDF sent to response stream');
      
    } catch (error) {
      console.error("❌ Loi tao PDF hoa don:", error.message);
      console.error("   Stack:", error.stack);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: error.message });
      }
    }
  }
};

module.exports = PdfUtil;
