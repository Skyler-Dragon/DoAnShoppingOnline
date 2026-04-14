import React, { Component } from 'react';
import axios from 'axios';
import MyContext from '../contexts/MyContext';

class OrderDetail extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      editMode: false,
      order: null,
      notes: '',
      cancelReason: '',
      selectedStatus: '',
      showCancelForm: false,
      paymentMethod: '',
      deliveryAddress: '',
      shippingFee: 0,
      discount: 0
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.order !== this.props.order && this.props.order) {
      this.setState({
        order: this.props.order,
        notes: this.props.order.notes || '',
        cancelReason: this.props.order.cancelReason || '',
        paymentMethod: this.props.order.paymentMethod || '',
        deliveryAddress: this.props.order.deliveryAddress || '',
        shippingFee: this.props.order.shippingFee || 0,
        discount: this.props.order.discount || 0,
        selectedStatus: this.props.order.status || ''
      });
    }
  }

  // Status workflow states
  getAvailableStatusTransitions() {
    const currentStatus = this.state.selectedStatus;
    const transitions = {
      'PENDING': ['APPROVED', 'CANCELED'],
      'APPROVED': ['PREPARING', 'CANCELED'],
      'PREPARING': ['SHIPPING', 'CANCELED'],
      'SHIPPING': ['COMPLETED', 'CANCELED'],
      'COMPLETED': ['REFUND_REQUESTED'],
      'CANCELED': [],
      'REFUND_REQUESTED': ['REFUND_APPROVED', 'CANCELED']
    };
    return transitions[currentStatus] || [];
  }

  handleStatusChange(e) {
    const newStatus = e.target.value;
    this.setState({ selectedStatus: newStatus });
    
    if (newStatus === 'CANCELED') {
      this.setState({ showCancelForm: true });
    } else {
      this.setState({ showCancelForm: false });
      this.updateOrderStatus(newStatus);
    }
  }

  updateOrderStatus(newStatus) {
    const { order, notes, cancelReason, paymentMethod, deliveryAddress, shippingFee, discount } = this.state;
    const body = {
      status: newStatus,
      notes: notes,
      cancelReason: newStatus === 'CANCELED' ? cancelReason : '',
      paymentMethod: paymentMethod,
      deliveryAddress: deliveryAddress,
      shippingFee: shippingFee,
      discount: discount
    };

    const config = { headers: { 'x-access-token': this.context.token } };
    axios.put(`/api/admin/orders/update/${order._id}`, body, config).then((res) => {
      if (res.data.success !== false) {
        alert('Cập nhật đơn hàng thành công!');
        this.props.onOrderUpdated();
        this.setState({ showCancelForm: false });
      } else {
        alert('Cập nhật thất bại!');
      }
    });
  }

  handlePrintPDF() {
    const { order } = this.state;
    if (order) {
      const pdfUrl = `/api/admin/orders/pdf/${order._id}?token=${this.context.token}`;
      
      // Mở PDF trong tab mới
      window.open(pdfUrl, '_blank');
    }
  }

  handleGenerateInvoice() {
    const { order, notes } = this.state;
    if (!order) {
      alert('Vui lòng chọn một đơn hàng!');
      return;
    }

    const config = { headers: { 'x-access-token': this.context.token } };
    const body = {
      adminUsername: this.context.admin?.username || 'admin',
      notes: notes
    };

    axios.post(`/api/admin/invoices/${order._id}`, body, config).then((res) => {
      if (res.data.success) {
        alert('✅ Hóa đơn đã được tạo và duyệt thành công!');
        console.log('Invoice created:', res.data.invoice);
        this.props.onOrderUpdated();
      } else {
        alert('❌ ' + (res.data.message || 'Tạo hóa đơn thất bại!'));
      }
    }).catch((error) => {
      console.error('Error generating invoice:', error);
      alert('❌ Lỗi khi tạo hóa đơn: ' + (error.response?.data?.message || error.message));
    });
  }

  handleDownloadInvoicePDF(invoiceId, invoiceNo) {
    if (!invoiceId) {
      alert('Không thể tải hóa đơn!');
      return;
    }

    const pdfUrl = `/api/admin/invoices/pdf/${invoiceId}?token=${this.context.token}`;
    
    // Tạo link tạm thời để download
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.setAttribute('download', `Invoice_${invoiceNo}.pdf`);
    link.setAttribute('target', '_blank');
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  handleUpdateOrder() {
    if (this.state.selectedStatus === 'CANCELED' && !this.state.cancelReason) {
      alert('Vui lòng nhập lý do hủy đơn!');
      return;
    }
    this.updateOrderStatus(this.state.selectedStatus);
  }

  handleNotesChange(e) {
    this.setState({ notes: e.target.value });
  }

  handleCancelReasonChange(e) {
    this.setState({ cancelReason: e.target.value });
  }

  handleDeliveryAddressChange(e) {
    this.setState({ deliveryAddress: e.target.value });
  }

  handlePaymentMethodChange(e) {
    this.setState({ paymentMethod: e.target.value });
  }

  handleShippingFeeChange(e) {
    this.setState({ shippingFee: parseFloat(e.target.value) || 0 });
  }

  handleDiscountChange(e) {
    this.setState({ discount: parseFloat(e.target.value) || 0 });
  }

  render() {
    if (!this.state.order) {
      return (
        <div className="order-detail-form">
          <h2 className="detail-title">CHI TIẾT ĐƠN HÀNG</h2>
          <div className="order-placeholder">Chọn một đơn hàng để xem chi tiết</div>
        </div>
      );
    }

    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const order = this.state.order;
    const items = order.items.map((item, index) => {
      const subtotal = item.product.price * item.quantity;
      return (
        <tr key={item.product._id} className="datatable">
          <td>{index + 1}</td>
          <td>{item.product.name}</td>
          <td className="cell-price">{formatVND(item.product.price)}</td>
          <td className="cell-quantity">{item.quantity}</td>
          <td className="cell-amount">{formatVND(subtotal)}</td>
        </tr>
      );
    });

    const subtotal = order.subtotal || order.total;
    const finaltotal = order.total || subtotal;

    return (
      <div className="order-detail-form">
        <h2 className="detail-title">CHI TIẾT ĐƠN HÀNG</h2>

        <div className="order-info-cards">
          <div className="info-card">
            <label>Mã ĐH</label>
            <span>{order._id}</span>
          </div>
          <div className="info-card">
            <label>Tên KH</label>
            <span>{order.customer.name}</span>
          </div>
          <div className="info-card">
            <label>Số ĐT</label>
            <span>{order.customer.phone}</span>
          </div>
          <div className="info-card">
            <label>Email</label>
            <span>{order.customer.email}</span>
          </div>
          <div className="info-card">
            <label>Ngày tạo</label>
            <span>{new Date(order.cdate).toLocaleString('vi-VN')}</span>
          </div>
          <div className="info-card">
            <label>Trạng thái</label>
            <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
          </div>
        </div>

        {/* Địa chỉ giao hàng */}
        <div className="delivery-section">
          <h3>Địa chỉ giao hàng</h3>
          <textarea 
            className="textarea-field"
            value={this.state.deliveryAddress}
            onChange={this.handleDeliveryAddressChange.bind(this)}
            placeholder="Nhập địa chỉ giao hàng chi tiết"
            rows="3"
          />
        </div>

        {/* Chi tiết sản phẩm */}
        <div className="items-table-wrapper">
          <h3 className="items-title">Danh sách sản phẩm</h3>
          <table className="datatable items-table">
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

        {/* Tóm tắt tài chính */}
        <div className="payment-summary">
          <h3>Tóm tắt thanh toán</h3>
          <div className="summary-row">
            <label>Tổng tiền hàng:</label>
            <span>{formatVND(subtotal)}</span>
          </div>
          <div className="summary-row">
            <label>Giảm giá:</label>
            <input 
              type="number" 
              className="input-field"
              value={this.state.discount}
              onChange={this.handleDiscountChange.bind(this)}
              min="0"
            />
            <span> ₫</span>
          </div>
          <div className="summary-row">
            <label>Phí vận chuyển:</label>
            <input 
              type="number" 
              className="input-field"
              value={this.state.shippingFee}
              onChange={this.handleShippingFeeChange.bind(this)}
              min="0"
            />
            <span> ₫</span>
          </div>
          <div className="summary-row total">
            <label>TỔNG CỘNG:</label>
            <span>{formatVND(finaltotal)}</span>
          </div>
        </div>

        {/* Phương thức thanh toán */}
        <div className="payment-method-section">
          <h3>Phương thức thanh toán</h3>
          <select 
            className="select-field"
            value={this.state.paymentMethod}
            onChange={this.handlePaymentMethodChange.bind(this)}
          >
            <option value="">-- Chọn phương thức --</option>
            <option value="COD">Thanh toán khi nhận (COD)</option>
            <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
            <option value="CARD">Thẻ tín dụng/Debit</option>
            <option value="E_WALLET">Ví điện tử</option>
          </select>
        </div>

        {/* Cập nhật trạng thái */}
        <div className="status-update-section">
          <h3>Cập nhật trạng thái</h3>
          <select 
            className="select-field"
            value={this.state.selectedStatus}
            onChange={this.handleStatusChange.bind(this)}
          >
            <option value={order.status}>{order.status} (Hiện tại)</option>
            {this.getAvailableStatusTransitions().map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          {this.state.showCancelForm && (
            <div className="cancel-form">
              <label>Lý do hủy đơn:</label>
              <textarea 
                className="textarea-field"
                value={this.state.cancelReason}
                onChange={this.handleCancelReasonChange.bind(this)}
                placeholder="Nhập lý do hủy đơn"
                rows="3"
              />
            </div>
          )}
        </div>

        {/* Ghi chú nội bộ */}
        <div className="notes-section">
          <h3>Ghi chú nội bộ cho nhân viên</h3>
          <textarea 
            className="textarea-field"
            value={this.state.notes}
            onChange={this.handleNotesChange.bind(this)}
            placeholder="Ví dụ: Khách hẹn giao sau 5h chiều, khách muốn kiểm tra hàng trước khi thanh toán..."
            rows="4"
          />
        </div>

        {/* Action buttons */}
        <div className="action-buttons">
          <button className="btn btn-save" onClick={this.handleUpdateOrder.bind(this)}>
            💾 Lưu thay đổi
          </button>
          <button className="btn btn-print" onClick={this.handlePrintPDF.bind(this)}>
            🖨️ In PDF
          </button>
          <button 
            className="btn btn-export"
            onClick={() => window.location.href = `/api/admin/orders/export/excel/${order.status}?token=${this.context.token}`}
          >
            📊 Xuất Excel
          </button>
          <button className="btn btn-invoice" onClick={this.handleGenerateInvoice.bind(this)}>
            📃 Tạo & Duyệt Hóa Đơn
          </button>
        </div>
      </div>
    );
  }
}

export default OrderDetail;
