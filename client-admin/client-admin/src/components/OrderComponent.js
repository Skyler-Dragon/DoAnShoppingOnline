import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import OrderDetail from './OrderDetailComponent';
import '../styles/OrderComponent.css';

class Order extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      orders: [],
      order: null,
      statusFilter: 'ALL',
      sortBy: 'date'
    };
  }

  render() {
    let filteredOrders = this.state.orders;

    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    // Filter by status
    if (this.state.statusFilter !== 'ALL') {
      filteredOrders = filteredOrders.filter(item => item.status === this.state.statusFilter);
    }

    // Filter by search query
    filteredOrders = filteredOrders.filter((item) => {
      const searchQuery = this.context.searchQuery.toLowerCase();
      return (
        item._id.toLowerCase().includes(searchQuery) ||
        item.customer.name.toLowerCase().includes(searchQuery) ||
        item.customer.phone.includes(searchQuery) ||
        item.status.toLowerCase().includes(searchQuery) ||
        item.total.toString().includes(searchQuery)
      );
    });

    // Sort
    if (this.state.sortBy === 'date') {
      filteredOrders.sort((a, b) => b.cdate - a.cdate);
    } else if (this.state.sortBy === 'price') {
      filteredOrders.sort((a, b) => b.total - a.total);
    }

    const orderRows = filteredOrders.map((item) => {
      return (
        <tr key={item._id} className="datatable" onClick={() => this.trItemClick(item)}>
          <td>{item._id}</td>
          <td>{new Date(item.cdate).toLocaleString('vi-VN')}</td>
          <td>{item.customer.name}</td>
          <td>{item.customer.phone}</td>
          <td className="cell-price">{formatVND(item.total)}</td>
          <td>
            <span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status}</span>
          </td>
          <td>
            <div className="action-links">
              <span 
                className="link-detail" 
                onClick={(e) => { e.stopPropagation(); this.trItemClick(item); }}
              >
                Xem
              </span>
            </div>
          </td>
        </tr>
      );
    });

    return (
      <div className="order-container">
        <div className="order-left">
          <h2 className="order-title">QUẢN LÝ ĐƠN HÀNG</h2>
          
          {/* Filter and Export Section */}
          <div className="order-controls">
            <div className="filter-group">
              <label>Lọc theo trạng thái:</label>
              <select 
                className="filter-select"
                value={this.state.statusFilter}
                onChange={(e) => this.setState({ statusFilter: e.target.value })}
              >
                <option value="ALL">Tất cả</option>
                <option value="PENDING">Chờ xác nhận</option>
                <option value="APPROVED">Đã xác nhận</option>
                <option value="PREPARING">Đang chuẩn bị</option>
                <option value="SHIPPING">Đang giao</option>
                <option value="COMPLETED">Hoàn thành</option>
                <option value="CANCELED">Đã hủy</option>
                <option value="REFUND_REQUESTED">Yêu cầu đổi/trả</option>
              </select>
            </div>

            <div className="sort-group">
              <label>Sắp xếp:</label>
              <select 
                className="sort-select"
                value={this.state.sortBy}
                onChange={(e) => this.setState({ sortBy: e.target.value })}
              >
                <option value="date">Mới nhất</option>
                <option value="price">Giá cao nhất</option>
              </select>
            </div>

            <div className="export-group">
              <button 
                className="btn btn-export-all"
                onClick={() => this.handleExportAllDelivered()}
              >
                📥 Xuất tất cả (Đã giao)
              </button>
              {this.state.statusFilter !== 'ALL' && (
                <button 
                  className="btn btn-export-status"
                  onClick={() => this.handleExportByStatus()}
                >
                  📥 Xuất {this.state.statusFilter}
                </button>
              )}
            </div>
          </div>

          {/* Orders Table */}
          <table className="datatable" border="1">
            <tbody>
              <tr className="datatable">
                <th>Mã ĐH</th>
                <th>Ngày tạo</th>
                <th>Tên KH</th>
                <th>ĐT</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
              {orderRows}
            </tbody>
          </table>
          
          <div className="order-count">
            Tổng: <strong>{filteredOrders.length}</strong> đơn hàng
          </div>
        </div>

        <div className="order-right">
          <OrderDetail
            order={this.state.order}
            onOrderUpdated={() => this.apiGetOrders()}
          />
        </div>
      </div>
    );
  }

  componentDidMount() {
    this.apiGetOrders();
  }

  // Event handlers
  trItemClick(item) {
    this.setState({ order: item });
  }

  handleExportAllDelivered() {
    const token = this.context.token;
    window.location.href = `/api/admin/orders/export/excel?token=${token}`;
  }

  handleExportByStatus() {
    const token = this.context.token;
    const status = this.state.statusFilter;
    window.location.href = `/api/admin/orders/export/excel/${status}?token=${token}`;
  }

  // APIs
  apiGetOrders() {
    const config = { headers: { 'x-access-token': this.context.token } };
    axios.get('/api/admin/orders', config).then((res) => {
      const result = res.data;
      this.setState({ orders: result });
    }).catch((error) => {
      console.error('Error fetching orders:', error);
    });
  }
}

export default Order;