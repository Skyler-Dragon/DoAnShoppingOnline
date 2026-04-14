import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import CartUtil from '../utils/CartUtil';
import withRouter from '../utils/withRouter';
import '../styles/MycartComponent.css';

class Mycart extends Component {
  static contextType = MyContext;

  // ===== EVENT HANDLERS =====
  lnkRemoveClick(id) {
    const mycart = this.context.mycart;
    const index = mycart.findIndex(x => x.product._id === id);
    if (index !== -1) {
      mycart.splice(index, 1);
      this.context.setMycart(mycart);
    }
  }

  lnkCheckoutClick() {
    if (window.confirm('Bạn có chắc chắn không?')) {
      if (this.context.mycart.length > 0) {
        const total = CartUtil.getTotal(this.context.mycart);
        const items = this.context.mycart;
        const customer = this.context.customer;
        if (customer) {
          this.apiCheckout(total, items, customer);
        } else {
          this.props.navigate('/login');
        }
      } else {
        alert('Giỏ hàng của bạn rỗng');
      }
    }
  }

  // ===== APIS =====
  apiCheckout(total, items, customer) {
    const body = { total: total, items: items, customer: customer };
    const config = { headers: { 'x-access-token': this.context.token } };
    axios.post('/api/customer/checkout', body, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('Đặt hàng thành công!');
        this.context.setMycart([]);
        this.props.navigate('/home');
      } else {
        alert('Đặt hàng thất bại!');
      }
    });
  }

  render() {
    const mycart = this.context.mycart.map((item, index) => {
      return (
        <tr key={item.product._id} className="cart-row">
          <td className="cart-no">{index + 1}</td>
          <td className="cart-id">{item.product._id}</td>
          <td className="cart-name">{item.product.name}</td>
          <td className="cart-category">{item.product.category.name}</td>
          <td className="cart-image">
            <img 
              src={"data:image/jpg;base64," + item.product.image} 
              alt={item.product.name}
            />
          </td>
          <td className="cart-price">{item.product.price}đ</td>
          <td className="cart-qty">{item.quantity}</td>
          <td className="cart-amount">{item.product.price * item.quantity}đ</td>
          <td className="cart-action">
            <button 
              className="btn-remove"
              onClick={() => this.lnkRemoveClick(item.product._id)}
            >
              Xóa
            </button>
          </td>
        </tr>
      );
    });

    return (
      <div className="cart-wrapper">
        <div className="cart-container">
          <h2 className="cart-title">GIỎ HÀNG CỦA TÔI</h2>
          <div className="table-responsive">
            <table className="cart-table">
              <thead>
                <tr className="table-header">
                  <th className="header-no">STT</th>
                  <th className="header-id">Mã Sản Phẩm</th>
                  <th className="header-name">Tên Sản Phẩm</th>
                  <th className="header-category">Danh Mục</th>
                  <th className="header-image">Hình Ảnh</th>
                  <th className="header-price">Giá</th>
                  <th className="header-qty">Số Lượng</th>
                  <th className="header-amount">Thành Tiền</th>
                  <th className="header-action">Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {mycart}
                <tr className="cart-total-row">
                  <td colSpan="6" className="total-label-cell"></td>
                  <td className="total-label">TỔNG CỘNG</td>
                  <td className="total-amount">{CartUtil.getTotal(this.context.mycart)}đ</td>
                  <td className="total-action">
                    <button 
                      className="btn-checkout"
                      onClick={() => this.lnkCheckoutClick()}
                    >
                      THANH TOÁN
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }
}

export default withRouter(Mycart);