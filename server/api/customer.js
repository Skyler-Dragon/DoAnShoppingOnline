const express = require('express');
const router = express.Router();

// daos
const CategoryDAO = require('../models/CategoryDAO');
const ProductDAO = require('../models/ProductDAO');
const OrderDAO = require('../models/OrderDAO'); // 1. Import OrderDAO
const InvoiceDAO = require('../models/InvoiceDAO'); // Import InvoiceDAO

// utils
const CryptoUtil = require('../utils/CryptoUtil');
const EmailUtil = require('../utils/EmailUtil');
const JwtUtil = require('../utils/JwtUtil');
const PdfUtil = require('../utils/PdfUtil');

// daos (tiếp theo)
const CustomerDAO = require('../models/CustomerDAO');

// --------------------------------------------------
// CATEGORY & PRODUCT ROUTES (GET)
// --------------------------------------------------

// Get all categories (main + sub)
router.get('/categories', async function(req, res) {
  const categories = await CategoryDAO.selectAll();
  res.json(categories);
});

// Get main categories only
router.get('/categories/main/all', async function(req, res) {
  const categories = await CategoryDAO.selectMainCategories();
  res.json(categories);
});

// Get sub-categories by parent ID
router.get('/categories/:parentid/sub', async function(req, res) {
  const parentid = req.params.parentid;
  const subcategories = await CategoryDAO.selectByParentID(parentid);
  res.json(subcategories);
});

router.get('/products/new', async function(req, res) {
  const products = await ProductDAO.selectTopNew(3);
  res.json(products);
});

router.get('/products/hot', async function(req, res) {
  const products = await ProductDAO.selectTopHot(3);
  res.json(products);
});

router.get('/products/category/:cid', async function(req, res) {
  const _cid = req.params.cid;
  
  // First, try to get products as a sub-category
  let products = await ProductDAO.selectByCatID(_cid);
  
  // If no products found, try as a main/parent category
  if (!products || products.length === 0) {
    products = await ProductDAO.selectByParentCatID(_cid);
  }
  
  res.json(products);
});

router.get('/products/search/:keyword', async function(req, res) {
  const keyword = req.params.keyword;
  const products = await ProductDAO.selectByKeyword(keyword);
  res.json(products);
});

router.get('/products/:id', async function(req, res) {
  const _id = req.params.id;
  const product = await ProductDAO.selectByID(_id);
  res.json(product);
});

// --------------------------------------------------
// CUSTOMER & AUTH ROUTES
// --------------------------------------------------

router.post('/signup', async function(req, res) {
  const { username, password, name, phone, email } = req.body;
  const dbCust = await CustomerDAO.selectByUsernameOrEmail(username, email);

  if (dbCust) {
    res.json({ success: false, message: 'Tên đăng nhập hoặc email đã tồn tại' });
  } else {
    const now = new Date().getTime();
    const token = CryptoUtil.md5(now.toString());
    const newCust = { username, password, name, phone, email, active: 0, token };
    const result = await CustomerDAO.insert(newCust);

    if (result) {
      const send = await EmailUtil.send(email, result._id, token);
      if (send) res.json({ success: true, message: 'Vui lòng kiểm tra email' });
      else res.json({ success: false, message: 'Lổi gửi email' });
    } else {
      res.json({ success: false, message: 'Lổi tạo tài khoản' });
    }
  }
});

router.post('/active', async function(req, res) {
  const { id, token } = req.body;
  const result = await CustomerDAO.active(id, token, 1);
  res.json(result);
});

router.post('/login', async function(req, res) {
  const { username, password } = req.body;
  if (username && password) {
    const customer = await CustomerDAO.selectByUsernameAndPassword(username, password);
    if (customer) {
      if (customer.active === 1) {
        const token = JwtUtil.genToken();
        res.json({ success: true, message: 'Xác thực thành công', token, customer });
      } else {
        res.json({ success: false, message: 'Tài khoản không hoạt động' });
      }
    } else {
      res.json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác' });
    }
  } else {
    res.json({ success: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
  }
});

router.get('/token', JwtUtil.checkToken, function(req, res) {
  const token = req.headers['x-access-token'] || req.headers['authorization'];
  res.json({ success: true, message: 'Token hợp lệ', token });
});

router.put('/customers/:id', JwtUtil.checkToken, async function(req, res) {
  const _id = req.params.id;
  const { username, password, name, phone, email } = req.body;
  const result = await CustomerDAO.update({ _id, username, password, name, phone, email });
  res.json(result);
});

// --------------------------------------------------
// MY CART / CHECKOUT (NEW)
// --------------------------------------------------

router.post('/checkout', JwtUtil.checkToken, async function(req, res) {
  const now = new Date().getTime();
  const total = req.body.total;
  const items = req.body.items;
  const customer = req.body.customer;
  const subtotal = req.body.subtotal || total;
  const discount = req.body.discount || 0;
  const shippingFee = req.body.shippingFee || 0;
  const deliveryAddress = req.body.deliveryAddress || '';
  const paymentMethod = req.body.paymentMethod || 'COD';

  // Tạo đối tượng đơn hàng với các trường mới
  const order = { 
    cdate: now, 
    total: total, 
    subtotal: subtotal,
    discount: discount,
    shippingFee: shippingFee,
    deliveryAddress: deliveryAddress,
    paymentMethod: paymentMethod,
    status: 'PENDING', 
    customer: customer, 
    items: items 
  };

  const result = await OrderDAO.insert(order);
  res.json(result);
});

// --------------------------------------------------
// MY CART / CHECKOUT (NEW)
// --------------------------------------------------
router.get('/orders/customer/:cid', JwtUtil.checkToken, async function(req, res) {
  const _cid = req.params.cid;
  const orders = await OrderDAO.selectByCustID(_cid);
  res.json(orders);
});

// --------------------------------------------------
// INVOICES (NEW)
// --------------------------------------------------
// Lấy tất cả hóa đơn của customer
router.get('/invoices/customer/:cid', JwtUtil.checkToken, async function(req, res) {
  try {
    const _cid = req.params.cid;
    const invoices = await InvoiceDAO.selectByCustID(_cid);
    res.json(invoices);
  } catch (error) {
    console.error('Lổi lấy danh sách hóa đơn:', error);
    res.status(500).json({ success: false, message: 'Lổi lấy danh sách hóa đơn' });
  }
});

// Lấy chi tiết một hóa đơn
router.get('/invoices/detail/:id', JwtUtil.checkToken, async function(req, res) {
  try {
    const invoiceId = req.params.id;
    const invoice = await InvoiceDAO.selectByID(invoiceId);
    if (invoice) {
      res.json({ success: true, invoice: invoice });
    } else {
      res.json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }
  } catch (error) {
    console.error('Lổi lấy chi tiết hóa đơn:', error);
    res.status(500).json({ success: false, message: 'Lổi lấy chi tiết hóa đơn' });
  }
});

// Xuất PDF hóa đơn - Không dùng middleware để control error tốt hơn
router.get('/invoices/pdf/:id', async function(req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const MyConstants = require('../utils/MyConstants');
    
    const invoiceId = req.params.id;
    const token = req.headers['x-access-token'] || req.query.token;
    
    console.log('\n════════════════════════════════════');
    console.log('📥 [CUSTOMER] PDF Download Request');
    console.log('════════════════════════════════════');
    console.log('Invoice ID:', invoiceId);
    console.log('Has token:', !!token);
    console.log('Time:', new Date().toLocaleString('vi-VN'));
    
    // Check token
    if (!token) {
      console.warn('⚠️  Không có token');
      return res.status(401).json({ success: false, message: 'Không có token' });
    }
    
    // Verify token with Promise
    await new Promise((resolve, reject) => {
      jwt.verify(token, MyConstants.JWT_SECRET, (err, decoded) => {
        if (err) {
          console.warn('⚠️  Xác minh token thất bại:', err.message);
          reject(new Error('Token không hợp lệ hoặc đã hết hạn'));
        } else {
          console.log('✓ Token đã xác minh cho người dùng:', decoded.username);
          resolve(decoded);
        }
      });
    });
    
    // Get invoice
    console.log('📂 Tải hóa đơn từ cơ sở dữ liệu...');
    const invoice = await InvoiceDAO.selectByID(invoiceId);
    
    if (!invoice) {
      console.error('❌ HÓA ĐƠN KHÔNG TÌM THẤY - ID:', invoiceId);
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }
    
    console.log('✓ Tìm thấy hóa đơn:', invoice.invoiceNo);
    console.log('  - Khách hàng: ' + (invoice.customer ? invoice.customer.name : '❌ MISSING'));
    console.log('  - Sản phẩm: ' + (invoice.items ? invoice.items.length : 0) + ' item(s)');
    console.log('  - Tổng: ' + (invoice.total || 'N/A'));
    
    // Check required fields
    if (!invoice.customer || !invoice.customer.name) {
      throw new Error('Hóa đơn thiếu thông tin khách hàng');
    }
    
    console.log('📄 Đang tạo PDF...');
    PdfUtil.generateInvoicePDF(invoice, res);
    
  } catch (error) {
    console.error('\n❌ ════════════════════════════');
    console.error('LỖI trong PDF endpoint');
    console.error('════════════════════════════');
    console.error('Tên:', error.name);
    console.error('Tin nhắn:', error.message);
    console.error('Stack:', error.stack);
    console.error('════════════════════════════\n');
    
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        message: error.message,
        type: error.name
      });
    } else {
      console.error('⚠️  Phản hồi đã được gửi, không thể gửi phản hồi lỗi');
    }
  }
});

module.exports = router;