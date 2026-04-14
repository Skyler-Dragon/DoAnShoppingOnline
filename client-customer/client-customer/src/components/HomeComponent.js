import axios from 'axios';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import '../styles/HomeComponent.css';

class Home extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newprods: [],
      hotprods: []
    };
  }

  componentDidMount() {
    this.apiGetNewProducts();
    this.apiGetHotProducts();
  }

  apiGetNewProducts() {
    axios.get('/api/customer/products/new').then((res) => {
      this.setState({ newprods: res.data });
    }).catch((error) => {
      console.error('Error fetching new products:', error);
    });
  }

  apiGetHotProducts() {
    axios.get('/api/customer/products/hot').then((res) => {
      this.setState({ hotprods: res.data });
    }).catch((error) => {
      console.error('Error fetching hot products:', error);
    });
  }

  render() {
    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const newprods = this.state.newprods
      .filter(item => item !== null && item !== undefined)
      .map((item) => {
        return (
          <div key={item._id} className="inline">
            <figure>
              <Link to={'/product/' + item._id}>
                <img src={'data:image/jpg;base64,' + item.image} width="300px" height="300px" alt="" />
              </Link>
              <figcaption className="text-center">
                {item.name}<br />Đơn giá: {formatVND(item.price)}
              </figcaption>
            </figure>
          </div>
        );
      });

    const hotprods = this.state.hotprods
      .filter(item => item !== null && item !== undefined)
      .map((item) => {
        return (
          <div key={item._id} className="inline">
            <figure>
              <Link to={'/product/' + item._id}>
                <img src={'data:image/jpg;base64,' + item.image} width="300px" height="300px" alt="" />
              </Link>
              <figcaption className="text-center">
                {item.name}<br />Đơn giá: {formatVND(item.price)}
              </figcaption>
            </figure>
          </div>
        );
      });

    return (
      <div className="home-wrapper">
        <div className="home-container">
          <div className="home-section">
            <h2 className="section-title">SảN PHẨM MỚI</h2>
            <div className="products-grid">
              {newprods}
            </div>
          </div>

          {this.state.hotprods.length > 0 &&
            <div className="home-section">
              <h2 className="section-title">SảN PHẨM NổI BẬT</h2>
              <div className="products-grid">
                {hotprods}
              </div>
            </div>
          }
        </div>

        <footer className="home-footer">
          <div className="footer-content">
            <div className="footer-section">
              <h4>ABOUT US</h4>
              <p>We provide the best quality products and exceptional customer service for all your shopping needs.</p>
            </div>
            <div className="footer-section">
              <h4>CONTACT INFO</h4>
              <p>Email: support@shoppingonline.com</p>
              <p>Phone: +84 123 456 789</p>
              <p>Address: 123 Tech Street, Ho Chi Minh City</p>
            </div>
            <div className="footer-section">
              <h4>QUICK LINKS</h4>
              <p><Link to="/">Home</Link></p>
              <p><Link to="/product">Products</Link></p>
              <p><Link to="/signup">Sign Up</Link></p>
              <p><Link to="/active">Activate Account</Link></p>
            </div>
            <div className="footer-section">
              <h4>FOLLOW US</h4>
              <p>Facebook | Twitter | Instagram | LinkedIn</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Shopping Online. All rights reserved.</p>
          </div>
        </footer>
      </div>
    );
  }
}

export default Home;