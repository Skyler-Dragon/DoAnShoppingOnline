import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import '../styles/CustomerComponent.css';

class Customer extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      customers: [],
      selectedCustomer: null,
      orders: [],
      order: null
    };
  }

  render() {
    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const customers = this.state.customers
      .filter((item) => {
        const searchQuery = this.context.searchQuery.toLowerCase();
        return (
          item._id.toLowerCase().includes(searchQuery) ||
          item.username.toLowerCase().includes(searchQuery) ||
          item.name.toLowerCase().includes(searchQuery) ||
          item.phone.includes(searchQuery) ||
          item.email.toLowerCase().includes(searchQuery)
        );
      })
      .map((item) => {
        const isSelected = this.state.selectedCustomer && this.state.selectedCustomer._id === item._id;
        return (
          <tr
            key={item._id}
            className={`datatable ${isSelected ? 'row-selected' : ''}`}
            onClick={() => this.trCustomerClick(item)}
          >
            <td>{item._id}</td>
            <td>{item.username}</td>
            <td>{item.name}</td>
            <td>{item.phone}</td>
            <td>{item.email}</td>
            <td>
              <span className={`status-badge status-${item.active === 0 ? 'pending' : 'approved'}`}>
                {item.active === 0 ? 'Chưa kích hoạt' : '\u0110ã kích hoạt'}
              </span>
            </td>
            <td>
              {item.active === 0 ? (
                <span
                  className="link"
                  onClick={(e) => {
                    e.stopPropagation();
                    this.lnkEmailClick(item);
                  }}
                >
                  Gửi Email
                </span>
              ) : (
                <span
                  className="link"
                  onClick={(e) => {
                    e.stopPropagation();
                    this.lnkDeactiveClick(item);
                  }}
                >
                  Khóa tài khoản
                </span>
              )}
            </td>
          </tr>
        );
      });

    const orders = this.state.orders.map((item) => {
      const isOrderSelected = this.state.order && this.state.order._id === item._id;
      return (
        <tr
          key={item._id}
          className={`datatable ${isOrderSelected ? 'row-selected' : ''}`}
          onClick={() => this.trOrderClick(item)}
        >
          <td>{item._id}</td>
          <td>{new Date(item.cdate).toLocaleString('vi-VN')}</td>
          <td className="cell-price">{formatVND(item.total)}</td>
          <td>
            <span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status}</span>
          </td>
        </tr>
      );
    });

    let items = null;
    if (this.state.order) {
      items = this.state.order.items.map((item, index) => {
        return (
          <tr key={item.product._id} className="datatable">
            <td>{index + 1}</td>
            <td>{item.product.name}</td>
            <td className="cell-price">{formatVND(item.product.price)}</td>
            <td>{item.quantity}</td>
            <td className="cell-amount">{formatVND(item.product.price * item.quantity)}</td>
          </tr>
        );
      });
    }

    return (
      <div className="customer-container">
        <div className="customer-left">
          <h2 className="customer-title">DANH SÁCH KHÁCH HÀNG</h2>
          <table className="datatable" border="1">
            <tbody>
              <tr className="datatable">
                <th>Mã</th>
                <th>Tên đăng nhập</th>
                <th>Tên KH</th>
                <th>ĐT</th>
                <th>Email</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
              {customers}
            </tbody>
          </table>
        </div>

        <div className="customer-right">
          {this.state.selectedCustomer && (
            <div className="customer-info-bar">
              <span className="label">Khách hàng:</span>
              <span className="customer-name">{this.state.selectedCustomer.name}</span>
            </div>
          )}
          <div className="order-list-section">
            <h3 className="section-title">DANH SÁCH ĐƠN HÀNG</h3>
            {this.state.orders.length > 0 ? (
              <table className="datatable orders-table" border="1">
                <tbody>
                  <tr className="datatable">
                    <th>Mã ĐH</th>
                    <th>Ngày</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                  </tr>
                  {orders}
                </tbody>
              </table>
            ) : (
              <div className="empty-message">Chọn một khách hàng để xem đơn hàng</div>
            )}
          </div>

          {this.state.order && (
            <div className="order-detail-section">
              <h3 className="section-title">CHI TIẾT ĐƠN HÀNG</h3>
              <div className="order-info">
                <div className="info-item">
                  <label>Mã đơn hàng</label>
                  <span>{this.state.order._id}</span>
                </div>
                <div className="info-item">
                  <label>Trạng thái</label>
                  <span className={`status-badge status-${this.state.order.status.toLowerCase()}`}>
                    {this.state.order.status}
                  </span>
                </div>
                <div className="info-item">
                  <label>Tổng tiền</label>
                  <span className="amount">{formatVND(this.state.order.total)}</span>
                </div>
              </div>
              <table className="datatable items-table" border="1">
                <tbody>
                  <tr className="datatable">
                    <th>STT</th>
                    <th>Sản phẩm</th>
                    <th>Giá</th>
                    <th>SL</th>
                    <th>Thành tiền</th>
                  </tr>
                  {items}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  componentDidMount() {
    this.apiGetCustomers();
  }

  // ================= EVENT =================
  trCustomerClick(item) {
    this.setState({ selectedCustomer: item, orders: [], order: null });
    this.apiGetOrdersByCustID(item._id);
  }

  trOrderClick(item) {
    this.setState({ order: item });
  }

  lnkDeactiveClick(item) {
    this.apiPutCustomerDeactive(item._id, item.token);
  }

  // ✅ THÊM EMAIL
  lnkEmailClick(item) {
    this.apiGetCustomerSendmail(item._id);
  }

  // ================= API =================
  apiGetCustomers() {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios.get('/api/admin/customers', config).then((res) => {
      this.setState({ customers: res.data });
    });
  }

  apiGetOrdersByCustID(cid) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios.get('/api/admin/orders/customer/' + cid, config).then((res) => {
      this.setState({ orders: res.data });
    });
  }

  apiPutCustomerDeactive(id, token) {
    const body = { token: token };
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios
      .put('/api/admin/customers/deactive/' + id, body, config)
      .then((res) => {
        if (res.data) {
          this.apiGetCustomers();
        } else {
          alert('SORRY BABY!');
        }
      });
  }

  // ✅ API SEND MAIL
  apiGetCustomerSendmail(id) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios
      .get('/api/admin/customers/sendmail/' + id, config)
      .then((res) => {
        const result = res.data;
        alert(result.message);
      });
  }
}

export default Customer;