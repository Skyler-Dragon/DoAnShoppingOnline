import axios from 'axios';
import React, { Component } from 'react';
import withRouter from '../utils/withRouter';
import MyContext from '../contexts/MyContext';
import '../styles/ProductDetailComponent.css';

class ProductDetail extends Component {
  static contextType = MyContext; // 2. Kết nối với MyContext để dùng this.context

  constructor(props) {
    super(props);
    this.state = {
      product: null,
      txtQuantity: 1 // 3. Khởi tạo trạng thái cho ô nhập số lượng
    };
  }

  // ===== EVENT HANDLERS =====
  btnAdd2CartClick(e) {
    e.preventDefault();
    const product = this.state.product;
    const quantity = parseInt(this.state.txtQuantity);

    if (quantity > 0) {
      const mycart = this.context.mycart;
      // Kiểm tra xem sản phẩm đã tồn tại trong giỏ hàng chưa
      const index = mycart.findIndex(x => x.product._id === product._id);

      if (index === -1) { 
        // Nếu chưa có, thêm mới
        const newItem = { product: product, quantity: quantity };
        mycart.push(newItem);
      } else { 
        // Nếu đã có, tăng số lượng lên
        mycart[index].quantity += quantity;
      }

      this.context.setMycart(mycart);
      alert('Đã thêm vào giỏ hàng!');
    } else {
      alert('Vui lòng nhập số lượng');
    }
  }

  render() {
    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const prod = this.state.product;

    if (prod != null) {
      return (
        <div className="detail-wrapper">
          <div className="detail-container">
            <h2 className="detail-title">CHI TIẾT SẢN PHẨM</h2>
            <div className="detail-content">
              <div className="detail-image-section">
                <img
                  src={"data:image/jpg;base64," + prod.image}
                  alt={prod.name}
                  className="detail-image"
                />
              </div>
              <div className="detail-info-section">
                <form className="detail-form">
                  <table className="detail-table">
                    <tbody>
                      <tr>
                        <td className="info-label">Mã sản phẩm:</td>
                        <td className="info-value">{prod._id}</td>
                      </tr>
                      <tr>
                        <td className="info-label">Tên sản phẩm:</td>
                        <td className="info-value">{prod.name}</td>
                      </tr>
                      <tr>
                        <td className="info-label">Danh mục:</td>
                        <td className="info-value">{prod.category.name}</td>
                      </tr>
                      <tr>
                        <td className="info-label">Giá:</td>
                        <td className="info-value price-value">{formatVND(prod.price)}</td>
                      </tr>
                      <tr>
                        <td className="info-label">Số lượng:</td>
                        <td className="info-value">
                          <input 
                            type="number" 
                            min="1" 
                            max="99" 
                            value={this.state.txtQuantity}
                            className="quantity-input"
                            onChange={(e) => { this.setState({ txtQuantity: e.target.value }) }} 
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <button 
                    type="submit"
                    className="btn-add-to-cart"
                    onClick={(e) => this.btnAdd2CartClick(e)}
                  >
                    🛒 THÊM VÀO GIỎ
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return <div />;
  }

  componentDidMount() {
    const params = this.props.params;
    this.apiGetProduct(params.id);
  }

  // ===== API =====
  apiGetProduct(id) {
    axios.get('/api/customer/products/' + id)
      .then((res) => {
        this.setState({ product: res.data });
      })
      .catch((err) => {
        console.error("Error loading product:", err);
      });
  }
}

export default withRouter(ProductDetail);