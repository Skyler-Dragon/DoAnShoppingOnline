import axios from 'axios';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import withRouter from '../utils/withRouter';
import '../styles/ProductComponent.css';

class Product extends Component {
  constructor(props) {
    super(props);
    this.state = {
      products: [],
      loading: false,
      error: null
    };
  }

  render() {
    const { products, loading, error } = this.state;
    
    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };
    
    if (loading) {
      return (
        <div className="product-wrapper">
          <div className="product-container">
            <h2 className="product-title">DANH SÁCH SẢN PHẨM</h2>
            <div className="loading-message">Đang tải sản phẩm...</div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="product-wrapper">
          <div className="product-container">
            <h2 className="product-title">DANH SÁCH SẢN PHẨM</h2>
            <div className="error-message">{error}</div>
          </div>
        </div>
      );
    }

    const prods = products.map((item) => {
      return (
        <div key={item._id} className="product-card">
          <figure className="product-figure">
            <Link to={'/product/' + item._id}>
              <img
                src={"data:image/jpg;base64," + item.image}
                alt={item.name}
                className="product-image"
              />
            </Link>
            <figcaption className="product-caption">
              <h3>{item.name}</h3>
              <p className="product-price">Đơn giá: {formatVND(item.price)}</p>
            </figcaption>
          </figure>
        </div>
      );
    });

    return (
      <div className="product-wrapper">
        <div className="product-container">
          <h2 className="product-title">DANH SÁCH SẢN PHẨM</h2>
          <div className="product-grid">
            {prods.length > 0 ? prods : <div className="empty-message">Không tìm thấy sản phẩm</div>}
          </div>
        </div>

        <footer className="product-footer">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Về chúng tôi</h4>
              <p>Chúng tôi cung cấp các sản phẩm chất lượng cao với giá cạnh tranh. Sứ mệnh của chúng tôi là làm cho việc mua sắm trở nên dễ dàng và dự kiến cho mọ i người.</p>
            </div>

            <div className="footer-section">
              <h4>Liên hệ với chúng tôi</h4>
              <p>Email: support@shoppingonline.com</p>
              <p>Phone: +1 (555) 123-4567</p>
              <p>Address: 123 Commerce St, Shop City, SC 12345</p>
            </div>

            <div className="footer-section">
              <h4>Quick Links</h4>
              <p><a href="/">Home</a></p>
              <p><a href="/product">Products</a></p>
              <p><a href="/myprofile">My Profile</a></p>
              <p><a href="/myorders">My Orders</a></p>
            </div>

            <div className="footer-section">
              <h4>Follow Us</h4>
              <p><a href="#facebook">Facebook</a></p>
              <p><a href="#twitter">Twitter</a></p>
              <p><a href="#instagram">Instagram</a></p>
              <p><a href="#linkedin">LinkedIn</a></p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 Shopping Online. All rights reserved. | Privacy Policy | Terms of Service</p>
          </div>
        </footer>
      </div>
    );
  }

  componentDidMount() {
    const params = this.props.params;

    if (params.cid) {
      this.apiGetProductsByCatID(params.cid);
    } 
    else if (params.keyword) {
      this.apiGetProductsByKeyword(params.keyword);
    }
  }

  componentDidUpdate(prevProps) {
    const params = this.props.params;

    if (params.cid && params.cid !== prevProps.params.cid) {
      this.apiGetProductsByCatID(params.cid);
    } 
    else if (params.keyword && params.keyword !== prevProps.params.keyword) {
      this.apiGetProductsByKeyword(params.keyword);
    }
  }

  // ===== API =====
  apiGetProductsByCatID(cid) {
    this.setState({ loading: true, error: null });
    axios.get('/api/customer/products/category/' + cid)
      .then((res) => {
        this.setState({ 
          products: res.data || [], 
          loading: false,
          error: res.data && res.data.length === 0 ? null : null 
        });
      })
      .catch((error) => {
        console.error('Error fetching products:', error);
        this.setState({ 
          products: [],
          loading: false, 
          error: 'Failed to load products' 
        });
      });
  }

  apiGetProductsByKeyword(keyword) {
    this.setState({ loading: true, error: null });
    axios.get('/api/customer/products/search/' + keyword)
      .then((res) => {
        this.setState({ 
          products: res.data || [], 
          loading: false 
        });
      })
      .catch((error) => {
        console.error('Error searching products:', error);
        this.setState({ 
          products: [],
          loading: false, 
          error: 'Failed to search products' 
        });
      });
  }
}

export default withRouter(Product);