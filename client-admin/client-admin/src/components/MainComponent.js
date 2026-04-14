import React, { Component } from 'react';
import { Routes, Route } from 'react-router-dom';

import MyContext from '../contexts/MyContext';
import Menu from './MenuComponent';
import Home from './HomeComponent';
import Product from './ProductComponent';
import Category from './CategoryComponent';
import Order from './OrderComponent';
import Customer from './CustomerComponent'; // ✅ THÊM

class Main extends Component {
  static contextType = MyContext;

  render() {
    if (this.context.token !== '') {
      return (
        <div className="body-admin">
          <Menu />

          <Routes>
            <Route path="/admin/home" element={<Home />} />
            <Route path="/admin/product" element={<Product />} />
            <Route path="/admin/category" element={<Category />} />
            <Route path="/admin/order" element={<Order />} />

            {/* ✅ THÊM ROUTE CUSTOMER */}
            <Route path="/admin/customer" element={<Customer />} />
          </Routes>

        </div>
      );
    }
    return <div />;
  }
}

export default Main;