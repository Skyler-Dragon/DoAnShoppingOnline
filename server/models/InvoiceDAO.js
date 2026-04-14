require('../utils/MongooseUtil');
const Models = require('./Models');
const mongoose = require('mongoose');

const InvoiceDAO = {
  // Tạo hóa đơn mới từ đơn hàng
  async insert(invoice) {
    invoice._id = new mongoose.Types.ObjectId();
    invoice.cdate = invoice.cdate || new Date().getTime();
    invoice.udate = invoice.cdate;
    invoice.status = invoice.status || 'PENDING';
    const result = await Models.Invoice.create(invoice);
    return result;
  },

  // Lấy hóa đơn theo ID
  async selectByID(_id) {
    const invoice = await Models.Invoice.findById(_id).exec();
    return invoice;
  },

  // Lấy tất cả hóa đơn (cho Admin)
  async selectAll() {
    const query = {};
    const mysort = { cdate: -1 };
    const invoices = await Models.Invoice.find(query).sort(mysort).exec();
    return invoices;
  },

  // Lấy hóa đơn theo Customer ID
  async selectByCustID(_cid) {
    const query = { 'customer._id': _cid };
    const mysort = { cdate: -1 };
    const invoices = await Models.Invoice.find(query).sort(mysort).exec();
    return invoices;
  },

  // Lấy hóa đơn theo Order ID
  async selectByOrderID(_oid) {
    const query = { 'order._id': _oid };
    const invoice = await Models.Invoice.findOne(query).exec();
    return invoice;
  },

  // Lấy hóa đơn theo Invoice Number
  async selectByInvoiceNo(invoiceNo) {
    const query = { invoiceNo: invoiceNo };
    const invoice = await Models.Invoice.findOne(query).exec();
    return invoice;
  },

  // Lấy hóa đơn theo trạng thái
  async selectByStatus(status) {
    const query = { status: status };
    const mysort = { cdate: -1 };
    const invoices = await Models.Invoice.find(query).sort(mysort).exec();
    return invoices;
  },

  // Cập nhật trạng thái hóa đơn
  async updateStatus(_id, newStatus) {
    const newvalues = { status: newStatus, udate: new Date().getTime() };
    const result = await Models.Invoice.findByIdAndUpdate(_id, newvalues, { new: true });
    return result;
  },

  // Cập nhật toàn bộ thông tin hóa đơn
  async updateFull(_id, updateData) {
    updateData.udate = new Date().getTime();
    const result = await Models.Invoice.findByIdAndUpdate(_id, updateData, { new: true });
    return result;
  },

  // Lấy hóa đơn đã được duyệt
  async selectApproved() {
    const query = { status: 'APPROVED' };
    const mysort = { approvalDate: -1 };
    const invoices = await Models.Invoice.find(query).sort(mysort).exec();
    return invoices;
  },

  // Lấy hóa đơn đã thanh toán
  async selectPaid() {
    const query = { status: 'PAID' };
    const mysort = { approvalDate: -1 };
    const invoices = await Models.Invoice.find(query).sort(mysort).exec();
    return invoices;
  },

  // Tạo số hóa đơn tự động
  async generateInvoiceNo() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    
    // Tìm số hóa đơn cao nhất trong tháng
    const startOfMonth = new Date(year, now.getMonth(), 1).getTime();
    const endOfMonth = new Date(year, now.getMonth() + 1, 0).getTime();
    
    const invoices = await Models.Invoice.find({
      cdate: { $gte: startOfMonth, $lte: endOfMonth }
    }).exec();
    
    const sequence = invoices.length + 1;
    const invoiceNo = `INV-${year}${month}-${String(sequence).padStart(3, '0')}`;
    
    return invoiceNo;
  }
};

module.exports = InvoiceDAO;
