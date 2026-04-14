import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import ProductDetail from './ProductDetailComponent';
import '../styles/ProductComponent.css';

class Product extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      products: [],
      itemSelected: null,
      curPage: 1,
      noPages: 0
    };
  }

  render() {
    // Format currency to VND (1 USD = 26,000 VND)
    const formatVND = (usd) => {
      const vnd = Math.round(usd * 26000);
      return vnd.toLocaleString('vi-VN') + '₫';
    };

    const rows = this.state.products
      .filter((item) => {
        const searchQuery = this.context.searchQuery.toLowerCase();
        return (
          item._id.toLowerCase().includes(searchQuery) ||
          item.name.toLowerCase().includes(searchQuery) ||
          item.category.name.toLowerCase().includes(searchQuery) ||
          item.price.toString().includes(searchQuery)
        );
      })
      .map((item) => {
        // Handle image source - check if it's base64 or URL
        let imageSrc = item.image;
        if (imageSrc && !imageSrc.startsWith('data:') && !imageSrc.startsWith('http')) {
          // If it's a base64 string without prefix, add the prefix
          imageSrc = `data:image/jpeg;base64,${imageSrc}`;
        }

        return (
          <tr
            key={item._id}
            className="datatable"
            onClick={() => this.trItemClick(item)}
          >
            <td>{item._id}</td>
            <td>{item.name}</td>
            <td className="cell-price">{formatVND(item.price)}</td>
            <td className="cell-image">
              {imageSrc ? (
                <img src={imageSrc} width="50" alt="Sản phẩm" onError={(e) => {
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2250%22%3E%3Crect fill=%22%23f0f0f0%22 width=%2250%22 height=%2250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2212%22 fill=%22%23999%22%3ENo Image%3C/text%3E%3C/svg%3E';
                }} />
              ) : (
                <span className="no-image">Không có hình</span>
              )}
            </td>
            <td>{new Date(item.cdate).toLocaleString('vi-VN')}</td>
            <td>{item.parentCategory ? item.parentCategory.name : 'Chưa có'}</td>
            <td>{item.category.name}</td>
          </tr>
        );
      });

    return (
      <div className="product-container">
        <div className="product-left">
          <h2 className="product-title">DANH SÁCH SẢN PHẨM</h2>

          <table className="datatable" border="1">
            <tbody>
              <tr className="datatable">
                <th>Mã SP</th>
                <th>Tên sản phẩm</th>
                <th>Giá</th>
                <th>Hình ảnh</th>
                <th>Ngày tạo</th>
                <th>Danh mục chính</th>
                <th>Danh mục con</th>
              </tr>
              {rows}
            </tbody>
          </table>

          <div className="pagination-center">
            {this.renderPaging()}
          </div>
        </div>

        <div className="product-right">
          <ProductDetail
            item={this.state.itemSelected}
            curPage={this.state.curPage}
            updateProducts={this.updateProducts}
          />
        </div>
      </div>
    );
  }

  componentDidMount() {
    this.apiGetProducts(this.state.curPage);
  }

  // ================= EVENT HANDLERS =================
  trItemClick(item) {
    this.setState({ itemSelected: item });
  }

  lnkPageClick(page) {
    this.setState({ curPage: page });
    this.apiGetProducts(page);
  }

  // ================= PAGING =================
  renderPaging() {
    const pages = [];
    for (let i = 1; i <= this.state.noPages; i++) {
      pages.push(
        <span
          key={i}
          className="link"
          onClick={() => this.lnkPageClick(i)}
        >
          {i}&nbsp;
        </span>
      );
    }
    return pages;
  }

  // ================= UPDATE FROM CHILD =================
  updateProducts = (products, noPages) => {
    this.setState({ products: products, noPages: noPages });
  };

  // ================= API =================
  apiGetProducts(page) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios
      .get('/api/admin/products?page=' + page, config)
      .then((res) => {
        const result = res.data;
        this.setState({
          products: result.products,
          noPages: result.noPages,
          curPage: result.curPage
        });
      });
  }
}

export default Product;
