import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '../contexts/MyContext';

class Inform extends Component {
  static contextType = MyContext;

  // ===== EVENT HANDLERS =====
  lnkLogoutClick() {
    this.context.setToken('');
    this.context.setCustomer(null);
    this.context.setMycart([]); // Xóa giỏ hàng khi người dùng đăng xuất
  }

  render() {
    const { token, customer, mycart } = this.context;

    if (!this.props.show) {
      return null;
    }

    return (
      <div className="border-bottom">
        <div className="inform-container">
          {token === '' ? (
            <div className="inform-links">
              <Link to="/login">Login</Link>
              <span> | </span>
              <Link to="/signup">Sign-up</Link>
              <span> | </span>
              <Link to="/active">Active</Link>
            </div>
          ) : (
            <div className="inform-user-section">
              <div className="user-avatar">
                <span className="avatar-initial">{customer?.name?.charAt(0).toUpperCase()}</span>
              </div>
              <div className="inform-links">
                <span className="greeting">Hello, <b className="username">{customer?.name}</b></span>
                <span> | </span>
                <Link to="/home" onClick={() => this.lnkLogoutClick()}>Logout</Link>
                <span> | </span>
                <Link to="/myprofile">My profile</Link>
                <span> | </span>
                <Link to="/myorders">My orders</Link>
                <span> | </span>
                <Link to="/invoices">My invoices</Link>
              </div>
            </div>
          )}

          <div className="mycart-section">
            <Link to="/mycart">My cart</Link>
            <span>have</span>
            <span className="mycart-count">{mycart.length}</span>
            <span>items</span>
          </div>
        </div>

        <div className="float-clear"></div>
      </div>
    );
  }
}

export default Inform;