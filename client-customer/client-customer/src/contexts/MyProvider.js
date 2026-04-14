import React, { Component } from 'react';
import MyContext from './MyContext';

class MyProvider extends Component {
  constructor(props) {
    super(props);

    this.state = {
      // ===== GLOBAL STATE =====
      token: '',
      customer: null,
      mycart: [], // Giỏ hàng mặc định là mảng rỗng

      // ===== FUNCTIONS =====
      setToken: this.setToken,
      setCustomer: this.setCustomer,
      setMycart: this.setMycart // Hàm cập nhật giỏ hàng
    };
  }

  // ===== SET TOKEN =====
  setToken = (value) => {
    this.setState({ token: value });
  };

  // ===== SET CUSTOMER =====
  setCustomer = (value) => {
    this.setState({ customer: value });
  };

  // ===== SET MYCART =====
  setMycart = (value) => {
    this.setState({ mycart: value });
  };

  render() {
    return (
      <MyContext.Provider value={this.state}>
        {this.props.children}
      </MyContext.Provider>
    );
  }
}

export default MyProvider;