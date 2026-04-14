const express = require("express");
const router = express.Router();

// utils
const JwtUtil = require("../utils/JwtUtil");
const EmailUtil = require("../utils/EmailUtil");
const PdfUtil = require("../utils/PdfUtil");
const ExcelUtil = require("../utils/ExcelUtil");

// daos
const AdminDAO = require("../models/AdminDAO");
const CategoryDAO = require("../models/CategoryDAO");
const ProductDAO = require("../models/ProductDAO");
const OrderDAO = require("../models/OrderDAO");
const CustomerDAO = require("../models/CustomerDAO");
const InvoiceDAO = require("../models/InvoiceDAO");

// --- LOGIN & AUTH ---
router.post("/login", async function (req, res) {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    const admin = await AdminDAO.selectByUsernameAndPassword(username, password);
    if (admin) {
      const token = JwtUtil.genToken(admin.username, admin.password);
      res.json({ success: true, message: "Xác thực thành công", token: token });
    } else {
      res.json({ success: false, message: "Tên đăng nhập hoặc mật khẩu không chính xác" });
    }
  } else {
    res.json({ success: false, message: "Vui lòng nhập tên đăng nhập và mật khẩu" });
  }
});

router.get("/token", JwtUtil.checkToken, function (req, res) {
  const token = req.headers["x-access-token"] || req.headers["authorization"];
  res.json({ success: true, message: "Token hợp lệ", token: token });
});

// ===================== CATEGORY =====================
// Get all categories (main + sub)
router.get("/categories", JwtUtil.checkToken, async function (req, res) {
  const categories = await CategoryDAO.selectAll();
  res.json(categories);
});

// Get main categories only
router.get("/categories/main/all", JwtUtil.checkToken, async function (req, res) {
  const categories = await CategoryDAO.selectMainCategories();
  res.json(categories);
});

// Get sub-categories by parent ID
router.get("/categories/:parentid/sub", JwtUtil.checkToken, async function (req, res) {
  const parentid = req.params.parentid;
  const subcategories = await CategoryDAO.selectByParentID(parentid);
  res.json(subcategories);
});

// Post main category
router.post("/categories", JwtUtil.checkToken, async function (req, res) {
  const name = req.body.name;
  const category = { name: name, parentCategoryId: null };
  const result = await CategoryDAO.insert(category);
  res.json(result);
});

// Post sub-category (now just inserts into categories collection)
router.post("/categories/:parentid/sub", JwtUtil.checkToken, async function (req, res) {
  const parentid = req.params.parentid;
  const name = req.body.name;
  const category = { name: name, parentCategoryId: parentid };
  const result = await CategoryDAO.insert(category);
  res.json(result);
});

// Update category (main or sub - all in one collection)
router.put("/categories/:id", JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const name = req.body.name;
  const parentCategoryId = req.body.parentCategoryId || null;
  const category = { _id: _id, name: name, parentCategoryId: parentCategoryId };
  const result = await CategoryDAO.update(category);
  res.json(result);
});

// Delete category (main or sub - all in one collection)
router.delete("/categories/:id", JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const result = await CategoryDAO.delete(_id);
  res.json(result);
});

// ===================== PRODUCT =====================
router.get('/products', JwtUtil.checkToken, async function (req, res) {
  let products = await ProductDAO.selectAll();

  const sizePage = 4;
  const noPages = Math.ceil(products.length / sizePage);

  let curPage = 1;
  if (req.query.page) curPage = parseInt(req.query.page);

  const offset = (curPage - 1) * sizePage;
  products = products.slice(offset, offset + sizePage);

  const result = { products: products, noPages: noPages, curPage: curPage };
  res.json(result);
});

router.post('/products', JwtUtil.checkToken, async function (req, res) {
  const name = req.body.name;
  const price = req.body.price;
  const cid = req.body.category;
  const parCid = req.body.parentCategory;
  const image = req.body.image;

  const now = new Date().getTime();
  const category = await CategoryDAO.selectByID(cid);
  const parentCategory = parCid ? await CategoryDAO.selectByID(parCid) : null;

  const product = {
    name: name,
    price: price,
    image: image,
    cdate: now,
    category: category,
    parentCategory: parentCategory
  };

  const result = await ProductDAO.insert(product);
  res.json(result);
});

router.put('/products/:id', JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const name = req.body.name;
  const price = req.body.price;
  const cid = req.body.category;
  const parCid = req.body.parentCategory;
  const image = req.body.image;

  console.log('=== PUT /products/:id ===');
  console.log('ID:', _id);
  console.log('Name:', name);
  console.log('Price:', price);
  console.log('Category (Sub) ID:', cid);
  console.log('Parent Category (Main) ID:', parCid);
  console.log('Image length:', image?.length || 0);
  console.log('==================');

  const now = new Date().getTime();
  const category = await CategoryDAO.selectByID(cid);
  const parentCategory = parCid ? await CategoryDAO.selectByID(parCid) : null;

  console.log('Loaded category object:', category?.name);
  console.log('Loaded parentCategory object:', parentCategory?.name);

  const product = {
    _id: _id,
    name: name,
    price: price,
    image: image,
    cdate: now,
    category: category,
    parentCategory: parentCategory
  };

  console.log('Saving product with parentCategory:', parentCategory?.name);

  const result = await ProductDAO.update(product);
  console.log('Cập nhật kết quả:', result ? `thành công - ${result.name}` : 'thất bại');
  res.json(result);
});

router.delete('/products/:id', JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const result = await ProductDAO.delete(_id);
  res.json(result);
});

// ===================== CUSTOMER =====================
router.get('/customers', JwtUtil.checkToken, async function (req, res) {
  const customers = await CustomerDAO.selectAll();
  res.json(customers);
});

// ✅ Deactive customer
router.put('/customers/deactive/:id', JwtUtil.checkToken, async function (req, res) {
  try {
    const _id = req.params.id;
    const token = req.body.token;
    
    // Get customer info before deactivating
    const customer = await CustomerDAO.selectByID(_id);
    
    if (!customer) {
      return res.json({ success: false, message: 'Không tìm thấy khách hàng' });
    }

    // Deactivate account
    const result = await CustomerDAO.active(_id, token, 0);
    
    // Send disable notification email
    if (result.success && customer.email) {
      try {
        const emailSent = await EmailUtil.sendDisableNotification(customer.email, customer.name);
        console.log('📧 Email thông báo disable đã gửi tới:', customer.email);
        return res.json({ 
          success: true, 
          message: 'Đã vô hiệu hóa tài khoản và gửi email thông báo'
        });
      } catch (emailError) {
        console.error('⚠️ Gửi email thông báo thất bại:', emailError.message);
        // Even if email fails, account is already deactivated
        return res.json({ 
          success: true, 
          message: 'Đã vô hiệu hóa tài khoản (gửi email thất bại)',
          emailError: emailError.message
        });
      }
    } else {
      return res.json(result);
    }
  } catch (error) {
    console.error('❌ Lỗi vô hiệu hóa tài khoản:', error.message);
    res.status(500).json({ success: false, message: 'Lỗi vô hiệu hóa tài khoản: ' + error.message });
  }
});

// ✅ Gửi email cho customer
router.get('/customers/sendmail/:id', JwtUtil.checkToken, async function (req, res) {
  try {
    const _id = req.params.id;
    const cust = await CustomerDAO.selectByID(_id);

    if (!cust) {
      return res.status(404).json({ success: false, message: 'Không tồn tại khách hàng' });
    }

    if (!cust.email) {
      return res.status(400).json({ success: false, message: 'Khách hàng không có email' });
    }

    try {
      const send = await EmailUtil.send(cust.email, cust._id, cust.token);
      if (send) {
        console.log('✅ Email xác thực đã gửi tới:', cust.email);
        return res.json({ success: true, message: 'Email xác thực đã gửi thành công' });
      } else {
        throw new Error('Gửi email thất bại');
      }
    } catch (emailError) {
      console.error('❌ Lỗi gửi email:', emailError.message);
      return res.status(500).json({ 
        success: false, 
        message: 'Lỗi gửi email: ' + emailError.message 
      });
    }
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    res.status(500).json({ success: false, message: 'Lỗi: ' + error.message });
  }
});

// ===================== ORDER =====================
router.get('/orders', JwtUtil.checkToken, async function (req, res) {
  const orders = await OrderDAO.selectAll();
  res.json(orders);
});

// Lấy order theo customer
router.get('/orders/customer/:cid', JwtUtil.checkToken, async function (req, res) {
  const _cid = req.params.cid;
  const orders = await OrderDAO.selectByCustID(_cid);
  res.json(orders);
});

// Lấy order theo trạng thái
router.get('/orders/status/:status', JwtUtil.checkToken, async function (req, res) {
  const status = req.params.status;
  const orders = await OrderDAO.selectByStatus(status);
  res.json(orders);
});

// Lấy chi tiết one order
router.get('/orders/detail/:id', JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const order = await OrderDAO.selectByID(_id);
  if (order) {
    res.json({ success: true, order: order });
  } else {
    res.json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }
});

// Cập nhật trạng thái đơn hàng
router.put('/orders/status/:id', JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const newStatus = req.body.status;
  const result = await OrderDAO.updateStatus(_id, newStatus);
  res.json(result);
});

// Cập nhật toàn bộ thông tin đơn hàng (trạng thái, ghi chú, lý do hủy, v.v)
router.put('/orders/update/:id', JwtUtil.checkToken, async function (req, res) {
  const _id = req.params.id;
  const updateData = req.body;
  const result = await OrderDAO.updateFull(_id, updateData);
  res.json(result);
});

// Xuất PDF hóa đơn
// Xuất PDF đơn hàng - Không dùng middleware để control error tốt hơn
router.get('/orders/pdf/:id', async function (req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const MyConstants = require('../utils/MyConstants');
    
    const orderId = req.params.id;
    const token = req.headers['x-access-token'] || req.query.token;
    
    console.log('\n════════════════════════════════════');
    console.log('📥 [ADMIN] Order PDF Download Request');
    console.log('════════════════════════════════════');
    console.log('Order ID:', orderId);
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
    
    // Get order
    console.log('📂 Tải đơn hàng từ cơ sở dữ liệu...');
    const order = await OrderDAO.selectByID(orderId);
    
    if (!order) {
      console.error('❌ ĐƠN HÀNG KHÔNG TÌM THẤY - ID:', orderId);
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }
    
    console.log('✓ Tìm thấy đơn hàng:', order._id);
    console.log('  - Khách hàng: ' + (order.customer ? order.customer.name : '❌ MISSING'));
    console.log('  - Sản phẩm: ' + (order.items ? order.items.length : 0) + ' item(s)');
    console.log('  - Tổng: ' + (order.total || 'N/A'));
    console.log('📋 Order Details:');
    console.log('  - Order Object Keys:', Object.keys(order).join(', '));
    console.log('  - Items[0]:', order.items && order.items[0] ? Object.keys(order.items[0]).join(', ') : 'N/A');
    
    // Check required fields
    if (!order.customer || !order.customer.name) {
      throw new Error('Đơn hàng thiếu thông tin khách hàng');
    }
    
    console.log('📄 Đang tạo PDF...');
    PdfUtil.generateOrderPDF(order, res);
    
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

// Xuất Excel danh sách đơn hàng đã giao hàng
// Xuất Excel danh sách đơn hàng đã giao hàng
router.get('/orders/export/excel', async function (req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const MyConstants = require('../utils/MyConstants');
    
    const token = req.headers['x-access-token'] || req.query.token;
    
    console.log('\n♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫');
    console.log('📄 [ADMIN] Export Excel All Delivered Orders');
    console.log('♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫');
    console.log('Token tồn tại:', !!token);
    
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
    
    const orders = await OrderDAO.selectDeliveredAndPaid();
    console.log('Xuất', orders.length, 'đơn hàng...');
    await ExcelUtil.generateOrdersExcel(orders, res);
    return;
  } catch (error) {
    console.error('Lổi xuất Excel:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Lổi xuất Excel: ' + error.message });
    }
  }
});

// Xuất Excel danh sách đơn hàng theo trạng thái
router.get('/orders/export/excel/:status', async function (req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const MyConstants = require('../utils/MyConstants');
    
    const status = req.params.status;
    const token = req.headers['x-access-token'] || req.query.token;
    
    console.log('\n♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫');
    console.log('📄 [ADMIN] Export Excel Orders By Status:', status);
    console.log('♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫♫');
    console.log('Token tồn tại:', !!token);
    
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
    
    const orders = await OrderDAO.selectByStatus(status);
    console.log('Xuất', orders.length, 'đơn hàng có trạng thái:', status);
    await ExcelUtil.generateOrdersExcelByStatus(orders, status, res);
    return;
  } catch (error) {
    console.error('Lổi xuất Excel:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Lổi xuất Excel: ' + error.message });
    }
  }
});

// ===================== INVOICE =====================
// Tạo hóa đơn từ đơn hàng (duyệt đơn hàng)
router.post('/invoices/:orderId', JwtUtil.checkToken, async function (req, res) {
  try {
    const orderId = req.params.orderId;
    const adminUsername = req.body.adminUsername || 'admin';
    const notes = req.body.notes || '';

    // Lấy thông tin đơn hàng
    const order = await OrderDAO.selectByID(orderId);
    if (!order) {
      return res.json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    // Kiểm tra xem hóa đơn đã tồn tại chưa
    const existingInvoice = await InvoiceDAO.selectByOrderID(orderId);
    if (existingInvoice) {
      return res.json({ success: false, message: 'Hóa đơn đã tồn tại cho đơn hàng này' });
    }

    // Tạo số hóa đơn
    const invoiceNo = await InvoiceDAO.generateInvoiceNo();

    // Tạo hóa đơn
    const invoice = {
      invoiceNo: invoiceNo,
      order: order,
      customer: order.customer,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      total: order.total,
      cdate: order.cdate,
      approvalDate: new Date().getTime(),
      approvalAdmin: adminUsername,
      status: 'APPROVED',
      paymentMethod: order.paymentMethod,
      deliveryAddress: order.deliveryAddress,
      notes: notes
    };

    const result = await InvoiceDAO.insert(invoice);
    res.json({ success: true, message: 'Hóa đơn được tạo thành công', invoice: result });
  } catch (error) {
    console.error('Lỗi tạo hóa đơn:', error);
    res.status(500).json({ success: false, message: 'Lỗi tạo hóa đơn' });
  }
});

// Lấy tất cả hóa đơn (cho Admin)
router.get('/invoices', JwtUtil.checkToken, async function (req, res) {
  try {
    const invoices = await InvoiceDAO.selectAll();
    res.json(invoices);
  } catch (error) {
    console.error('Lổi lấy danh sách hóa đơn:', error);
    res.status(500).json({ success: false, message: 'Lổi lấy danh sách hóa đơn' });
  }
});

// Lấy chi tiết hóa đơn
router.get('/invoices/detail/:id', JwtUtil.checkToken, async function (req, res) {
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

// Cập nhật trạng thái hóa đơn
router.put('/invoices/status/:id', JwtUtil.checkToken, async function (req, res) {
  try {
    const invoiceId = req.params.id;
    const newStatus = req.body.status;
    const result = await InvoiceDAO.updateStatus(invoiceId, newStatus);
    res.json(result);
  } catch (error) {
    console.error('Lổi cập nhật trạng thái hóa đơn:', error);
    res.status(500).json({ success: false, message: 'Lổi cập nhật trạng thái hóa đơn' });
  }
});

// Lấy hóa đơn theo trạng thái
router.get('/invoices/status/:status', JwtUtil.checkToken, async function (req, res) {
  try {
    const status = req.params.status;
    const invoices = await InvoiceDAO.selectByStatus(status);
    res.json(invoices);
  } catch (error) {
    console.error('Lỗi lấy hóa đơn theo trạng thái:', error);
    res.status(500).json({ success: false, message: 'Lỗi lấy hóa đơn theo trạng thái' });
  }
});

// Xuất PDF hóa đơn
router.get('/invoices/pdf/:id', async function (req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const MyConstants = require('../utils/MyConstants');
    
    const invoiceId = req.params.id;
    const token = req.headers['x-access-token'] || req.query.token;
    
    console.log('\n════════════════════════════════════');
    console.log('📥 [ADMIN] PDF Download Request');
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
    console.log('📂 Fetching invoice from database...');
    const invoice = await InvoiceDAO.selectByID(invoiceId);
    
    if (!invoice) {
      console.error('❌ HÓA ĐƠN KHÔNG TÌM THẤY - ID:', invoiceId);
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }
    
    console.log('✓ Invoice found:', invoice.invoiceNo);
    console.log('  - Customer: ' + (invoice.customer ? invoice.customer.name : '❌ MISSING'));
    console.log('  - Order: ' + (invoice.order ? invoice.order._id : '❌ MISSING'));
    console.log('  - Items: ' + (invoice.items ? invoice.items.length : 0) + ' item(s)');
    console.log('  - Total: ' + (invoice.total || 'N/A'));
    
    // Check required fields
    if (!invoice.customer || !invoice.customer.name) {
      throw new Error('Hóa đơn thiếu thông tin khách hàng');
    }
    
    console.log('📄 Generating PDF...');
    PdfUtil.generateInvoicePDF(invoice, res);
    
  } catch (error) {
    console.error('\n❌ ════════════════════════════');
    console.error('ERROR in PDF endpoint');
    console.error('════════════════════════════');
    console.error('Name:', error.name);
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    console.error('════════════════════════════\n');
    
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        message: error.message,
        type: error.name
      });
    } else {
      console.error('⚠️  Response already sent, cannot send error response');
    }
  }
});

module.exports = router;