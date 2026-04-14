import axios from 'axios';
import React, { Component } from 'react';
import { Navigate } from 'react-router-dom';
import MyContext from '../contexts/MyContext';
import '../styles/MyordersComponent.css';

class Myorders extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      orders: [],
      order: null
    };
  }

  componentDidMount() {
    if (this.context.customer) {
      const cid = this.context.customer._id;
      this.apiGetOrdersByCustID(cid);
    }
  }

  // ===== EVENT HANDLERS =====
  trItemClick(item) {
    this.setState({ order: item });
  }

  // ===== APIS =====
  apiGetOrdersByCustID(cid) {
    const config = { headers: { 'x-access-token': this.context.token } };
    axios.get('/api/customer/orders/customer/' + cid, config).then((res) => {
      const result = res.data;
      this.setState({ orders: result });
    });
  }

  render() {
    if (this.context.token === '') return (<Navigate replace to='/login' />);

    const formatVND = (usd) => {
      const vnd = usd * 26000;
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const orders = this.state.orders.map((item) => {
      return (
        <tr key={item._id} className="order-row" onClick={() => this.trItemClick(item)}>
          <td className="order-id">{item._id}</td>
          <td className="order-date">{new Date(item.cdate).toLocaleString('vi-VN')}</td>
          <td className="order-name">{item.customer.name}</td>
          <td className="order-phone">{item.customer.phone}</td>
          <td className="order-total">{formatVND(item.total)}</td>
          <td className="order-status">
            <span className={`status-badge status-${item.status.toLowerCase()}`}>
              {item.status}
            </span>
          </td>
        </tr>
      );
    });

    let items = [];
    if (this.state.order) {
      items = this.state.order.items.map((item, index) => {
        return (
          <tr key={item.product._id} className="detail-row">
            <td className="detail-no">{index + 1}</td>
            <td className="detail-id">{item.product._id}</td>
            <td className="detail-name">{item.product.name}</td>
            <td className="detail-image">
              <img src={"data:image/jpg;base64," + item.product.image} alt={item.product.name} />
            </td>
            <td className="detail-price">{formatVND(item.product.price)}</td>
            <td className="detail-qty">{item.quantity}</td>
            <td className="detail-amount">{formatVND(item.product.price * item.quantity)}</td>
          </tr>
        );
      });
    }

    return (
      <div className="orders-wrapper">
        <div className="orders-container">
          <div className="orders-section">
            <h2 className="orders-title">DANH SÁCH ĐƠN HÀNG</h2>
            <div className="table-responsive">
              <table className="orders-table">
                <thead>
                  <tr className="table-header">
                    <th className="header-id">Mã Đơn Hàng</th>
                    <th className="header-date">Ngày Tạo</th>
                    <th className="header-name">Tên Khách Hàng</th>
                    <th className="header-phone">Điện Thoại</th>
                    <th className="header-total">Tổng Tiền</th>
                    <th className="header-status">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody>
                  {orders}
                </tbody>
              </table>
            </div>
          </div>

          {this.state.order && (
            <div className="detail-section">
              <h2 className="detail-title">CHI TIẾT ĐƠN HÀNG</h2>
              <div className="order-info">
                <p><strong>Mã Đơn Hàng:</strong> {this.state.order._id}</p>
                <p><strong>Khách Hàng:</strong> {this.state.order.customer.name} ({this.state.order.customer.phone})</p>
              </div>
              <div className="table-responsive">
                <table className="detail-table">
                  <thead>
                    <tr className="table-header">
                      <th className="header-no">STT</th>
                      <th className="header-prod-id">Mã Sản Phẩm</th>
                      <th className="header-prod-name">Tên Sản Phẩm</th>
                      <th className="header-image">Hình Ảnh</th>
                      <th className="header-price">Giá</th>
                      <th className="header-qty">Số Lượng</th>
                      <th className="header-amount">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default Myorders;