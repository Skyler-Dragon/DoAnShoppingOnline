import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '../contexts/MyContext';
import '../styles/MenuComponent.css';

class Menu extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      isMenuOpen: false
    };
  }

  toggleMenu = () => {
    this.setState(prevState => ({
      isMenuOpen: !prevState.isMenuOpen
    }));
  }

  handleSearchChange = (e) => {
    const searchValue = e.target.value;
    this.context.setSearchQuery(searchValue);
  }

  render() {
    const { isMenuOpen } = this.state;

    return (
      <>
        <div className="header-top">
          <div className="header-left">
            <button className="hamburger-btn" onClick={this.toggleMenu}>
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>

          <div className="header-search">
            <div className="search-container">
              <input 
                type="text" 
                placeholder="Tìm kiếm" 
                className="search-input"
                onChange={this.handleSearchChange}
              />
            </div>
          </div>

          <div className="header-user">
            Hello <b>{this.context.username}</b> |{' '}
            <a href="" onClick={this.lnkLogoutClick}>
              Logout
            </a>
          </div>
        </div>

        <div className={`sidebar ${isMenuOpen ? 'open' : 'closed'}`}>
          <ul className="menu">
            <li className="menu">
              <Link to="/admin/home">Trang chủ</Link>
            </li>

            <li className="menu">
              <Link to="/admin/category">Danh mục</Link>
            </li>

            <li className="menu">
              <Link to="/admin/product">Sản phẩm</Link>
            </li>

            <li className="menu">
              <Link to="/admin/order">Đơn hàng</Link>
            </li>

            <li className="menu">
              <Link to="/admin/customer">Khách hàng</Link>
            </li>
          </ul>
        </div>

        {isMenuOpen && (
          <div className="backdrop" onClick={this.toggleMenu}></div>
        )}
      </>
    );
  }

  lnkLogoutClick = (e) => {
    e.preventDefault();
    this.context.setToken('');
    this.context.setUsername('');
  };
}

export default Menu;