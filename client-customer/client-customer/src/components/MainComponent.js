import React, { Component } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Menu from './MenuComponent';
import Inform from './InformComponent';
import Home from './HomeComponent';
import Product from './ProductComponent';
import ProductDetail from './ProductDetailComponent';
import Signup from './SignupComponent';
import Active from './ActiveComponent';
import Login from './LoginComponent';
import Myprofile from './MyprofileComponent';
import Mycart from './MycartComponent';
import Myorders from './MyordersComponent'; // 1. Import Component đơn hàng
import InvoiceHistory from './InvoiceHistoryComponent'; // Import Invoice Component

class Main extends Component {
  constructor(props) {
    super(props);
    this.state = {
      showInform: true
    };
  }

  toggleInform = () => {
    this.setState(prevState => ({
      showInform: !prevState.showInform
    }));
  }

  render() {
    return (
      <div className="body-customer">
        <Menu onToggleInform={this.toggleInform} />
        <Inform show={this.state.showInform} />
        <Routes>
          <Route path="/" element={<Navigate replace to="/home" />} />
          <Route path="/home" element={<Home />} />
          <Route path="/product" element={<Product />} />
          <Route path="/product/category/:cid" element={<Product />} />
          <Route path="/product/search/:keyword" element={<Product />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/active" element={<Active />} />
          <Route path="/login" element={<Login />} />
          <Route path="/myprofile" element={<Myprofile />} />
          <Route path="/mycart" element={<Mycart />} />
          {/* 2. Khai báo route chính xác cho trang đơn hàng */}
          <Route path="/myorders" element={<Myorders />} />
          {/* Invoice/Hóa đơn route */}
          <Route path="/invoices" element={<InvoiceHistory />} /> 
        </Routes>
      </div>
    );
  }
}

export default Main;