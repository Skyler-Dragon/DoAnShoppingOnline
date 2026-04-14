const ExcelJS = require('exceljs');

const ExcelUtil = {
  // Xuất danh sách đơn hàng đã giao và thanh toán ra Excel
  async generateOrdersExcel(orders, res) {
    try {
      console.log('🔧 [ExcelUtil] Start generating Orders Excel');
      console.log('  Order count:', orders.length);
      
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Orders');

      worksheet.columns = [
        { header: 'Mã đơn', key: 'orderId', width: 20 },
        { header: 'Khách hàng', key: 'customerName', width: 20 },
        { header: 'Số điện thoại', key: 'customerPhone', width: 15 },
        { header: 'Ngày tạo', key: 'createdDate', width: 18 },
        { header: 'Phương thức TT', key: 'paymentMethod', width: 15 },
        { header: 'Tổng tiền', key: 'total', width: 15 },
        { header: 'Phí ship', key: 'shippingFee', width: 12 },
        { header: 'Giảm giá', key: 'discount', width: 12 },
        { header: 'Trạng thái', key: 'status', width: 15 },
        { header: 'Ngày cập nhật', key: 'updatedDate', width: 18 }
      ];

      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };
      worksheet.getRow(1).alignment = { horizontal: 'center', vertical: 'center' };

      orders.forEach((order) => {
        worksheet.addRow({
          orderId: order._id.toString(),
          customerName: order.customer.name,
          customerPhone: order.customer.phone,
          createdDate: new Date(order.cdate).toLocaleString('vi-VN'),
          paymentMethod: order.paymentMethod || 'N/A',
          total: order.total,
          shippingFee: order.shippingFee || 0,
          discount: order.discount || 0,
          status: order.status,
          updatedDate: new Date(order.udate || order.cdate).toLocaleString('vi-VN')
        });
      });

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          row.alignment = { horizontal: 'left', vertical: 'center' };
          if (row.getCell('total').value) {
            row.getCell('total').numFmt = '#,##0 ₫';
          }
          if (row.getCell('shippingFee').value) {
            row.getCell('shippingFee').numFmt = '#,##0 ₫';
          }
          if (row.getCell('discount').value) {
            row.getCell('discount').numFmt = '#,##0 ₫';
          }
        }
      });

      const totalRow = worksheet.addRow({
        orderId: 'TỔNG CỘNG',
        customerName: '',
        customerPhone: '',
        createdDate: '',
        paymentMethod: '',
        total: { formula: `SUM(F2:F${orders.length + 1})` },
        shippingFee: { formula: `SUM(G2:G${orders.length + 1})` },
        discount: { formula: `SUM(H2:H${orders.length + 1})` },
        status: '',
        updatedDate: ''
      });

      totalRow.font = { bold: true };
      totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };

      console.log('📝 Setting response headers...');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Orders_${new Date().getTime()}.xlsx"`);

      console.log('📊 Writing Excel workbook to response...');
      await workbook.xlsx.write(res);
      console.log('✅ Excel export completed');
      res.end();
    } catch (error) {
      console.error('❌ Lỗi tạo Excel:', error.message);
      console.error('   Stack:', error.stack);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Lỗi tạo Excel: ' + error.message });
      } else {
        res.end();
      }
    }
  },

  // Xuất danh sách đơn hàng với bộ lọc trạng thái
  async generateOrdersExcelByStatus(orders, status, res) {
    try {
      console.log('🔧 [ExcelUtil] Start generating Orders Excel By Status:', status);
      console.log('  Order count:', orders.length);
      
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(`Orders_${status}`);

      worksheet.columns = [
        { header: 'Mã đơn', key: 'orderId', width: 20 },
        { header: 'Khách hàng', key: 'customerName', width: 20 },
        { header: 'Số điện thoại', key: 'customerPhone', width: 15 },
        { header: 'Ngày tạo', key: 'createdDate', width: 18 },
        { header: 'Phương thức TT', key: 'paymentMethod', width: 15 },
        { header: 'Tổng tiền', key: 'total', width: 15 },
        { header: 'Địa chỉ giao', key: 'deliveryAddress', width: 40 },
        { header: 'Trạng thái', key: 'status', width: 15 }
      ];

      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };
      worksheet.getRow(1).alignment = { horizontal: 'center', vertical: 'center' };

      orders.forEach((order) => {
        worksheet.addRow({
          orderId: order._id.toString(),
          customerName: order.customer.name,
          customerPhone: order.customer.phone,
          createdDate: new Date(order.cdate).toLocaleString('vi-VN'),
          paymentMethod: order.paymentMethod || 'N/A',
          total: order.total,
          deliveryAddress: order.deliveryAddress || 'Chưa cập nhật',
          status: order.status
        });
      });

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          row.alignment = { horizontal: 'left', vertical: 'center' };
          if (row.getCell('total').value) {
            row.getCell('total').numFmt = '#,##0 ₫';
          }
        }
      });

      console.log('📝 Setting response headers...');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Orders_${status}_${new Date().getTime()}.xlsx"`);

      console.log('📊 Writing Excel workbook to response...');
      
      // Use stream events for proper handling
      return new Promise((resolve, reject) => {
        res.on('error', (err) => {
          console.error('❌ Response stream error:', err.message);
          reject(err);
        });

        workbook.xlsx.write(res)
          .then(() => {
            console.log('✅ Excel export completed');
            res.end();
            resolve();
          })
          .catch((err) => {
            console.error('❌ Error writing workbook:', err.message);
            if (!res.headersSent) {
              res.status(500).json({ success: false, message: 'Lỗi ghi Excel: ' + err.message });
            }
            reject(err);
          });
      });
    } catch (error) {
      console.error('❌ Lỗi tạo Excel:', error.message);
      console.error('   Stack:', error.stack);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Lỗi tạo Excel: ' + error.message });
      } else {
        res.end();
      }
    }
  }
};

module.exports = ExcelUtil;
