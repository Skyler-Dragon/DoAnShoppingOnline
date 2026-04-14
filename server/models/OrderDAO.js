require('../utils/MongooseUtil');
const Models = require('./Models');
const mongoose = require('mongoose');

const OrderDAO = {
  // Hàm thêm đơn hàng mới
  async insert(order) {
    order._id = new mongoose.Types.ObjectId();
    order.cdate = order.cdate || new Date().getTime();
    order.udate = order.cdate;
    order.status = order.status || 'PENDING';
    const result = await Models.Order.create(order);
    return result;
  },

  // Hàm lấy danh sách đơn hàng theo Customer ID (cho khách hàng)
  async selectByCustID(_cid) {
    const query = { 'customer._id': _cid };
    const orders = await Models.Order.find(query).exec();
    return orders;
  },

  // Hàm lấy tất cả đơn hàng (cho Admin)
  async selectAll() {
    const query = {};
    const mysort = { cdate: -1 };
    const orders = await Models.Order.find(query).sort(mysort).exec();
    return orders;
  },

  // Hàm lấy đơn hàng theo trạng thái
  async selectByStatus(status) {
    const query = { status: status };
    const mysort = { cdate: -1 };
    const orders = await Models.Order.find(query).sort(mysort).exec();
    return orders;
  },

  // Hàm lấy một đơn hàng theo ID
  async selectByID(_id) {
    const order = await Models.Order.findById(_id).exec();
    return order;
  },

  // Hàm cập nhật trạng thái đơn hàng
  async updateStatus(_id, newStatus) {
    const newvalues = { status: newStatus, udate: new Date().getTime() };
    const result = await Models.Order.findByIdAndUpdate(_id, newvalues, { new: true });
    return result;
  },

  // Hàm cập nhật toàn bộ đơn hàng (trạng thái, ghi chú, lý do hủy, v.v)
  async updateFull(_id, orderData) {
    const newvalues = {
      ...orderData,
      udate: new Date().getTime()
    };
    const result = await Models.Order.findByIdAndUpdate(_id, newvalues, { new: true });
    return result;
  },

  // Hàm lấy đơn hàng đã thanh toán và giao hàng (cho Excel export)
  async selectDeliveredAndPaid() {
    const query = { status: 'COMPLETED' };
    const mysort = { cdate: -1 };
    const orders = await Models.Order.find(query).sort(mysort).exec();
    return orders;
  },

  // Hàm cập nhật trạng thái với lý do (hủy đơn)
  async update(_id, newStatus) {
    const newvalues = { status: newStatus, udate: new Date().getTime() };
    const result = await Models.Order.findByIdAndUpdate(_id, newvalues, { new: true });
    return result;
  }
};

module.exports = OrderDAO;