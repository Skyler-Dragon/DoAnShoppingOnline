import axios from 'axios';
import React, { Component } from 'react';
import { Navigate } from 'react-router-dom';
import MyContext from '../contexts/MyContext';
import '../styles/InvoiceHistoryComponent.css';

class InvoiceHistory extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      invoices: [],
      selectedInvoice: null,
      loading: false,
      error: null
    };
  }

  componentDidMount() {
    if (this.context.customer) {
      const cid = this.context.customer._id;
      this.apiGetInvoicesByCustID(cid);
    }
  }

  // ===== EVENT HANDLERS =====
  handleInvoiceClick(invoice) {
    this.setState({ selectedInvoice: invoice });
  }

  handleBackClick() {
    this.setState({ selectedInvoice: null });
  }

  handleDownloadPDF(invoice) {
    if (!invoice || !invoice._id) {
      alert('Không thể tải hóa đơn!');
      return;
    }

    const token = this.context.token;
    const pdfUrl = `/api/customer/invoices/pdf/${invoice._id}`;
    
    console.log('Tải PDF:', invoice.invoiceNo);
    console.log('ID Hóa Đơn:', invoice._id);
    console.log('Token tồn tại:', !!token);

    // Fetch API
    fetch(pdfUrl, {
      method: 'GET',
      headers: {
        'x-access-token': token,
        'Accept': 'application/pdf'
      }
    })
    .then(response => {
      console.log('Status phản hồi:', response.status);
      console.log('Loại phản hồi:', response.type);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.blob();
    })
    .then(blob => {
      console.log('Kích thước blob:', blob.size);
      console.log('Loại blob:', blob.type);
      
      if (blob.type === 'application/json') {
        return blob.text().then(text => {
          const error = JSON.parse(text);
          throw new Error(error.message || 'Lỗi không xác định');
        });
      }
      
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${invoice.invoiceNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      console.log('Tải PDF thành công');
    })
    .catch(error => {
      console.error('Lỗi tải:', error);
      alert('Lỗi tải PDF: ' + error.message);
    });
  }

  // ===== APIS =====
  apiGetInvoicesByCustID(cid) {
    this.setState({ loading: true, error: null });
    const config = { headers: { 'x-access-token': this.context.token } };
    axios.get('/api/customer/invoices/customer/' + cid, config)
      .then((res) => {
        const result = res.data;
        this.setState({ invoices: result, loading: false });
      })
      .catch((error) => {
        console.error('Lỗi tải hóa đơn:', error);
        this.setState({ 
          error: 'Lỗi tải danh sách hóa đơn',
          loading: false 
        });
      });
  }

  render() {
    if (this.context.token === '') return (<Navigate replace to='/login' />);

    const { invoices, selectedInvoice, loading, error } = this.state;

    // Hàm format tiền tệ VND
    const formatVND = (usd) => {
      const vnd = usd * 26000;
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    // Show invoice detail view
    if (selectedInvoice) {
      return this.renderInvoiceDetail(selectedInvoice, formatVND);
    }

    // Show invoice list view
    const invoiceList = invoices.map((invoice) => {
      const createdDate = new Date(invoice.cdate).toLocaleDateString('vi-VN');
      const approvalDate = invoice.approvalDate ? new Date(invoice.approvalDate).toLocaleDateString('vi-VN') : 'Chưa duyệt';
      
      return (
        <tr key={invoice._id} className="invoice-row" onClick={() => this.handleInvoiceClick(invoice)}>
          <td className="invoice-no">{invoice.invoiceNo}</td>
          <td className="invoice-order-id">{invoice.order._id.substring(0, 8)}...</td>
          <td className="invoice-date">{createdDate}</td>
          <td className="invoice-approval">
            {approvalDate}
          </td>
          <td className="invoice-total">{formatVND(invoice.total)}</td>
          <td className="invoice-status">
            <span className={`status-badge status-${invoice.status.toLowerCase()}`}>
              {invoice.status}
            </span>
          </td>
        </tr>
      );
    });

    return (
      <div className="invoice-wrapper">
        <div className="invoice-container">
          <div className="invoice-section">
            <h2 className="invoice-title">HÓA ĐƠN CỦA TÔI</h2>
            
            {loading && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Đang tải hóa đơn...</p>
              </div>
            )}

            {error && (
              <div className="error-message">
                <p>⚠️ {error}</p>
              </div>
            )}

            {!loading && invoices.length === 0 && (
              <div className="empty-state">
                <p>Chưa có hóa đơn nào. Hãy tạo một đơn hàng để nhận hóa đơn!</p>
              </div>
            )}

            {!loading && invoices.length > 0 && (
              <div className="table-responsive">
                <table className="invoices-table">
                  <thead>
                    <tr className="table-header">
                      <th className="header-no">Số Hóa Đơn</th>
                      <th className="header-order">Mã Đơn Hàng</th>
                      <th className="header-created">Ngày Tạo</th>
                      <th className="header-approval">Ngày Duyệt</th>
                      <th className="header-total">Tổng Tiền</th>
                      <th className="header-status">Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceList}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render invoice detail view
  renderInvoiceDetail(invoice, formatVND) {
    const items = (invoice.items && Array.isArray(invoice.items)) 
      ? invoice.items.map((item, index) => {
          const itemTotal = item.product.price * item.quantity;
          return (
            <tr key={item.product._id} className="detail-row">
              <td className="detail-no">{index + 1}</td>
              <td className="detail-name">{item.product.name}</td>
              <td className="detail-price">{formatVND(item.product.price)}</td>
              <td className="detail-qty">{item.quantity}</td>
              <td className="detail-amount">{formatVND(itemTotal)}</td>
            </tr>
          );
        })
      : (
        <tr>
          <td colSpan="5" style={{ textAlign: 'center', color: '#ff6b9d', padding: '20px' }}>
            Không có dữ liệu sản phẩm
          </td>
        </tr>
      );

    const createdDate = new Date(invoice.cdate).toLocaleString('vi-VN');
    const approvalDate = invoice.approvalDate ? new Date(invoice.approvalDate).toLocaleString('vi-VN') : 'Chưa duyệt';

    return (
      <div className="invoice-wrapper">
        <div className="invoice-container">
          <div className="invoice-detail-section">
            <div className="invoice-header">
              <button className="btn-back" onClick={() => this.handleBackClick()}>
                ← Quay Lại
              </button>
              <h2 className="detail-title">CHI TIẾT HÓA ĐƠN</h2>
              <button className="btn-download" onClick={() => this.handleDownloadPDF(invoice)}>
                📥 Tải PDF
              </button>
            </div>

            <div className="invoice-detail-content">
              {/* Invoice Info */}
              <div className="invoice-info-section">
                <div className="info-group">
                  <div className="info-item">
                    <span className="info-label">Số Hóa Đơn:</span>
                    <span className="info-value">{invoice.invoiceNo}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">ID Đơn Hàng:</span>
                    <span className="info-value">{invoice.order._id}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Ngày Tạo:</span>
                    <span className="info-value">{createdDate}</span>
                  </div>
                </div>
                <div className="info-group">
                  <div className="info-item">
                    <span className="info-label">Ngày Duyệt:</span>
                    <span className="info-value">{approvalDate}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Người Duyệt:</span>
                    <span className="info-value">{invoice.approvalAdmin || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Trạng Thái:</span>
                    <span className={`status-badge status-${invoice.status.toLowerCase()}`}>
                      {invoice.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="customer-info-section">
                <h3>Thông Tin Khách Hàng</h3>
                <div className="customer-details">
                  <p><strong>Tên:</strong> {invoice.customer.name}</p>
                  <p><strong>Điện Thoại:</strong> {invoice.customer.phone}</p>
                  <p><strong>Email:</strong> {invoice.customer.email}</p>
                  <p><strong>Địa Chỉ Giao Hàng:</strong> {invoice.deliveryAddress}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="items-section">
                <h3>Chi Tiết Sản Phẩm</h3>
                <div className="table-responsive">
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>Tên Sản Phẩm</th>
                        <th>Giá</th>
                        <th>Số Lượng</th>
                        <th>Thành Tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Summary */}
              <div className="summary-section">
                <div className="summary-row">
                  <span className="summary-label">Tổng Tiền Hàng:</span>
                  <span className="summary-value">{formatVND(invoice.subtotal)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="summary-row discount">
                    <span className="summary-label">Giảm Giá:</span>
                    <span className="summary-value">-{formatVND(invoice.discount)}</span>
                  </div>
                )}
                {invoice.shippingFee > 0 && (
                  <div className="summary-row">
                    <span className="summary-label">Phí Vận Chuyển:</span>
                    <span className="summary-value">{formatVND(invoice.shippingFee)}</span>
                  </div>
                )}
                <div className="summary-row total">
                  <span className="summary-label">TỔNG CỘNG:</span>
                  <span className="summary-value-total">{formatVND(invoice.total)}</span>
                </div>
              </div>

              {/* Payment & Delivery Info */}
              <div className="payment-delivery-section">
                <div className="info-box">
                  <h3>Phương Thức Thanh Toán</h3>
                  <p>{invoice.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : invoice.paymentMethod}</p>
                </div>
                <div className="info-box">
                  <h3>Ghi Chú Admin</h3>
                  <p>{invoice.notes || 'Không có ghi chú'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default InvoiceHistory;
