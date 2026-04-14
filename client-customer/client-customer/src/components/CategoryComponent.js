import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import CategoryDetail from './CategoryDetailComponent';
import '../styles/CategoryComponent.css';

class Category extends Component {
  static contextType = MyContext; // dùng this.context để truy cập global state

  constructor(props) {
    super(props);
    this.state = {
      mainCategories: [],
      subCategories: [],
      itemSelected: null,
      selectedMainCat: null
    };
  }

  render() {
    // Main categories
    const mainCates = this.state.mainCategories.map((item) => {
      const isSelected = this.state.selectedMainCat && this.state.selectedMainCat._id === item._id;
      return (
        <tr
          key={item._id}
          className={`category-row ${isSelected ? 'active' : ''}`}
          onClick={() => this.trMainCatClick(item)}
        >
          <td className="category-id">{item._id}</td>
          <td className="category-name">{item.name}</td>
        </tr>
      );
    });

    // Sub-categories
    const subCates = this.state.subCategories.map((item) => {
      const isSelected = this.state.itemSelected && this.state.itemSelected._id === item._id;
      return (
        <tr
          key={item._id}
          className={`category-row sub-category-row ${isSelected ? 'active' : ''}`}
          onClick={() => this.trSubCatClick(item)}
        >
          <td className="category-id">
            <span className="sub-indicator">└─</span> {item._id}
          </td>
          <td className="category-name">{item.name}</td>
        </tr>
      );
    });

    return (
      <div className="category-wrapper">
        <div className="category-container">
          <div className="category-list-section">
            <h2 className="category-title">DANH SÁCH DANH MỤC</h2>
            <div className="table-responsive">
              <table className="category-table">
                <thead>
                  <tr className="table-header">
                    <th className="header-id">Mã danh mục</th>
                    <th className="header-name">Tên danh mục</th>
                  </tr>
                </thead>
                <tbody>
                  {mainCates}
                  {subCates}
                </tbody>
              </table>
            </div>
          </div>

          <div className="category-detail-section">
            <CategoryDetail
              item={this.state.itemSelected}
              mainCat={this.state.selectedMainCat}
              updateCategories={this.updateCategories}
            />
          </div>
        </div>

        <footer className="category-footer">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Về chúng tôi</h4>
              <p>Chúng tôi cung cấp các sản phẩm chất lượng cao với giá cạnh tranh. Sứ mệnh của chúng tôi là làm cho việc mua sắm trở nên dễ dàng và dự kiến cho mọ i người.</p>
            </div>

            <div className="footer-section">
              <h4>Liên hệ với chúng tôi</h4>
              <p>Email: support@shoppingonline.com</p>
              <p>Đền thoại: +84 (555) 123-4567</p>
              <p>Địa chỉ: 123 Đường Thương mại, Thành phố mua sắm, SC 12345</p>
            </div>

            <div className="footer-section">
              <h4>Liên kết nhanh</h4>
              <p><a href="/">Trang chủ</a></p>
              <p><a href="/product">Sản phẩm</a></p>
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
    this.apiGetMainCategories();
  }

  // event handlers
  trMainCatClick(item) {
    this.setState({ selectedMainCat: item, itemSelected: null });
    this.apiGetSubCategories(item._id);
  }

  trSubCatClick(item) {
    this.setState({ itemSelected: item });
  }

  updateCategories = (categories) => {
    this.apiGetMainCategories();
  };

  // apis
  apiGetMainCategories() {
    axios.get('/api/customer/categories/main/all').then((res) => {
      this.setState({ mainCategories: res.data });
    });
  }

  apiGetSubCategories(parentID) {
    axios.get(`/api/customer/categories/${parentID}/sub`).then((res) => {
      this.setState({ subCategories: res.data });
    });
  }
}

export default Category;
