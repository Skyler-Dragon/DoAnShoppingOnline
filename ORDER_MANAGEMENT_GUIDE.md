# Hệ Thống Quản Lý Hóa Đơn/Đơn Hàng Nâng Cao

## 📋 Tổng Quan

Hệ thống quản lý hóa đơn đã được nâng cấp với 5 nhóm thao tác chính theo yêu cầu của Gemini:

### 1. **Xem Chi Tiết Bill (View Details)** ✅
- Thông tin khách hàng (Tên, SĐT, Email, Địa chỉ)
- Danh sách sản phẩm chi tiết (Tên, Số lượng, Giá, Thành tiền)
- Tóm tắt tài chính (Tổng tiền hàng, Giảm giá, Phí ship, Tổng cộng)
- Phương thức thanh toán
- Ghi chú nội bộ

### 2. **Cập Nhật Trạng Thái (Update Status)** ✅
Luồng trạng thái hoàn chỉnh:
- **PENDING** → Chờ xác nhận
- **APPROVED** → Đã xác nhận
- **PREPARING** → Đang chuẩn bị hàng
- **SHIPPING** → Đang giao hàng
- **COMPLETED** → Hoàn thành / Đã giao
- **REFUND_REQUESTED** → Yêu cầu đổi/trả
- **CANCELED** → Đã hủy (kèm lý do)

### 3. **Tìm Kiếm Và Lọc (Search & Filter)** ✅
- Tìm kiếm: Mã bill, tên khách, số điện thoại
- Lọc theo trạng thái
- Sắp xếp: Mới nhất, Giá cao nhất

### 4. **In Hóa Đơn (Print)** ✅
- Nút "In PDF" tạo hóa đơn PDF chuyên nghiệp
- Bao gồm: Thông tin khách, Danh sách sản phẩm, Tóm tắt tài chính
- Tải xuống tự động hoặc mở trong tab mới

### 5. **Xử Lý Sự Cố (Refund / Return)** ✅
- Cập nhật trạng thái "Yêu cầu đổi/trả"
- Ghi chú nội bộ chi tiết cho nhân viên
- Lý do hủy (nếu hủy đơn)

### **BONUS: Xuất Excel** ✅
- Xuất danh sách đơn hàng đã giao/thanh toán
- Xuất theo trạng thái cụ thể
- Tính tổng cộng tự động

---

## 🔧 Backend Implementation

### 1. **Mô Tả Dữ Liệu Mới**

File: `server/models/Models.js`

```javascript
const OrderSchema = mongoose.Schema(
  {
    _id: ObjectId,
    cdate: Number,              // Ngày tạo (timestamp ms)
    total: Number,              // Tổng tiền khách phải trả
    subtotal: Number,           // Tổng tiền hàng (chưa tính ship, giảm giá)
    discount: Number,           // Số tiền giảm giá
    shippingFee: Number,        // Phí vận chuyển
    status: String,             // PENDING | APPROVED | PREPARING | SHIPPING | COMPLETED | REFUND_REQUESTED | CANCELED
    paymentMethod: String,      // COD | BANK_TRANSFER | CARD | E_WALLET
    deliveryAddress: String,    // Địa chỉ giao hàng chi tiết
    customer: CustomerSchema,   // Thông tin khách hàng
    items: [ItemSchema],        // Danh sách sản phẩm
    notes: String,              // Ghi chú nội bộ cho nhân viên
    cancelReason: String,       // Lý do hủy đơn
    refundStatus: String,       // Trạng thái hoàn tiền
    udate: Number               // Lần cập nhật cuối (timestamp ms)
  }
);
```

### 2. **API Endpoints**

#### **Quản Lý Đơn Hàng**

```
GET    /api/admin/orders                    // Lấy tất cả đơn hàng
GET    /api/admin/orders/status/:status     // Lọc theo trạng thái
GET    /api/admin/orders/detail/:id         // Chi tiết 1 đơn
GET    /api/admin/orders/customer/:cid      // Đơn hàng của khách
```

#### **Cập Nhật Đơn Hàng**

```
PUT    /api/admin/orders/status/:id         // Chỉ cập nhật trạng thái
PUT    /api/admin/orders/update/:id         // Cập nhật toàn bộ thông tin
```

Body cho `/update/:id`:
```json
{
  "status": "APPROVED",
  "notes": "Khách hẹn giao sau 5h chiều",
  "cancelReason": "Khách đổi ý",
  "paymentMethod": "COD",
  "deliveryAddress": "123 Đường ABC, Q.1",
  "shippingFee": 30000,
  "discount": 50000
}
```

#### **Xuất PDF & Excel**

```
GET    /api/admin/orders/pdf/:id            // Tải PDF hóa đơn
GET    /api/admin/orders/export/excel       // Xuất tất cả (đã giao)
GET    /api/admin/orders/export/excel/:status // Xuất theo trạng thái
```

### 3. **Utility Files**

#### **PdfUtil.js** - Tạo PDF hóa đơn
```javascript
const PdfUtil = {
  generateOrderPDF(order, res) {
    // Tạo PDF với:
    // - Header: Logo, mã đơn, trạng thái
    // - Thông tin khách hàng
    // - Danh sách sản phẩm (bảng)
    // - Tóm tắt tài chính
    // - Phương thức thanh toán
    // - Ghi chú
  }
};
```

#### **ExcelUtil.js** - Xuất Excel danh sách đơn hàng
```javascript
const ExcelUtil = {
  generateOrdersExcel(orders, res) {
    // Columns: ID, Khách, SĐT, Ngày, PT TT, Tổng, Ship, Giảm, Status, Cập nhật
  },
  
  generateOrdersExcelByStatus(orders, status, res) {
    // Xuất theo trạng thái + Địa chỉ giao
  }
};
```

### 4. **OrderDAO - Các Phương Thức Mới**

```javascript
// Lấy đơn hàng theo trạng thái
selectByStatus(status)

// Lấy chi tiết 1 đơn
selectByID(_id)

// Cập nhật chỉ trạng thái
updateStatus(_id, newStatus)

// Cập nhật toàn bộ thông tin
updateFull(_id, orderData)

// Lấy đơn đã giao (cho Excel export)
selectDeliveredAndPaid()
```

### 5. **Dependencies Mới**

```bash
npm install pdfkit@^0.13.0     # Tạo PDF
npm install exceljs@^4.3.0     # Tạo Excel
```

---

## 🎨 Frontend Implementation

### 1. **OrderComponent.js** - Danh sách đơn hàng

**Tính Năng:**
- Hiển thị danh sách 2 cột (List + Chi tiết)
- **Lọc**: Theo trạng thái (Tất cả, Chờ xác nhận, Đã xác nhận, v.v)
- **Sắp xếp**: Mới nhất, Giá cao nhất
- **Tìm kiếm**: Mã, Tên khách, SĐT
- **Nút xuất**: "Xuất tất cả (Đã giao)", "Xuất [Status]"
- **Counter**: Hiển thị tổng số đơn đã lọc

### 2. **OrderDetailComponent.js** - Chi tiết đơn hàng

**Sections:**

#### **Thông Tin Khách Hàng**
- Mã ĐH, Tên, SĐT, Email
- Ngày tạo, Trạng thái hiện tại

#### **Địa Chỉ Giao Hàng**
- Textarea có thể chỉnh sửa
- Lưu vào database

#### **Danh Sách Sản Phẩm**
- Bảng: STT, Tên, Giá, SL, Thành tiền
- Format tiền: 123,456 ₫

#### **Tóm Tắt Thanh Toán**
- Tổng tiền hàng: đọc từ subtotal
- **Giảm giá**: Nhập số (input)
- **Phí vận chuyển**: Nhập số (input)
- **TỔNG CỘNG**: Tính lại tự động

#### **Phương Thức Thanh Toán**
```
- Thanh toán khi nhận (COD) ✅
- Chuyển khoản ngân hàng
- Thẻ tín dụng/Debit
- Ví điện tử
```

#### **Cập Nhật Trạng Thái**
- Dropdown với các trạng thái kế tiếp có sẵn
- Nếu chọn "CANCELED" → Hiển thị form nhập lý do
- Lưu ngay khi cập nhật

#### **Ghi Chú Nội Bộ**
- Textarea rộng
- Dùng cho: "Khách hẹn giao sau 5h", "Kiểm tra hàng trước nhận", v.v

#### **Nút Hành Động**
- 💾 **Lưu thay đổi**: Cập nhật tất cả
- 🖨️ **In PDF**: Mở PDF trong tab mới
- 📊 **Xuất Excel**: Tải Excel danh sách

### 3. **Styling (OrderComponent.css)**

**Màu sắc theo trạng thái:**
```css
.status-pending       { #f59e0b - Amber }
.status-approved      { #10b981 - Green }
.status-preparing     { #3b82f6 - Blue }
.status-shipping      { #8b5cf6 - Purple }
.status-completed     { #10b981 - Green }
.status-refund_requested { #ec4899 - Pink }
.status-canceled      { #ef4444 - Red }
```

**Layout:**
- Sections với background gradient
- Form fields với focus effects
- Buttons với hover animation
- Responsive: 2 cột desktop, 1 cột mobile

---

## 📊 Luồng Công Việc Thực Tế

### **Sáng: Admin Xác Nhận Đơn**
```
1. Vào "QUẢN LÝ ĐƠN HÀNG"
2. Lọc "PENDING" → Hiển thị đơn chờ xác nhận
3. Click đơn → Chi tiết phải tay
4. Xem: Tên khách, SĐT, Địa chỉ, Danh sách sản phẩm
5. Cập trạng thái: PENDING → APPROVED
6. Nhập ghi chú: "Giao chiều nay, giờ vàng 3-5h"
7. Lưu thay đổi
```

### **Trưa: Kho Chuẩn Bị Hàng**
```
1. Filter "APPROVED" → Xem đơn cần chuẩn bị
2. In PDF cho mỗi đơn (nút 🖨️)
3. Dán trên gói hàng + Dán mã vận chuyển
4. Cập nhật trạng thái: APPROVED → PREPARING
5. Khi hoàn thành: PREPARING → SHIPPING
```

### **Chiều: Giao Hàng**
```
1. Filter "SHIPPING" → Xem đơn đang giao
2. Tracking: Giao thành công → COMPLETED
3. Thanh toán COD (nếu có)
```

### **Cuối Ngày: Thống Kê**
```
1. Nút "Xuất tất cả (Đã giao)" → Download Excel
2. Thống kê: Bao nhiêu đơn giao, tổng tiền
3. Kiểm tra đơn "Yêu cầu đổi/trả" → Xử lý
```

### **Hủy Đơn**
```
1. Click "Cập nhật trạng thái" → Chọn "CANCELED"
2. Bắt buộc nhập "Lý do hủy"
3. Lưu → Đơn chuyển sang CANCELED
```

---

## 📝 Ví Dụ Request/Response

### **Tạo Đơn (Từ Khách)**
```bash
POST /api/customer/checkout
Header: x-access-token: <TOKEN>

Body:
{
  "total": 500000,
  "subtotal": 500000,
  "discount": 50000,
  "shippingFee": 30000,
  "deliveryAddress": "123 Lê Lợi, Q.1, TP.HCM",
  "paymentMethod": "COD",
  "customer": { ... },
  "items": [
    { "product": { ... }, "quantity": 2 },
    { "product": { ... }, "quantity": 1 }
  ]
}

Response:
{
  "_id": "xyz123",
  "cdate": 1704067200000,
  "status": "PENDING",
  "total": 480000,
  "subtotal": 500000,
  "discount": 50000,
  "shippingFee": 30000,
  ...
}
```

### **Cập Nhật Đơn (Admin)**
```bash
PUT /api/admin/orders/update/xyz123
Header: x-access-token: <ADMIN_TOKEN>

Body:
{
  "status": "PREPARING",
  "notes": "Khách yêu cầu bỏ túi lót",
  "paymentMethod": "COD",
  "deliveryAddress": "123 Lê Lợi, Q.1, TP.HCM",
  "shippingFee": 30000,
  "discount": 50000
}

Response:
{
  "_id": "xyz123",
  "status": "PREPARING",
  "udate": 1704067300000,
  "notes": "Khách yêu cầu bỏ túi lót",
  ...
}
```

### **Xuất Excel**
```bash
GET /api/admin/orders/export/excel?token=<TOKEN>
→ Tải file Orders_1704067200000.xlsx

GET /api/admin/orders/export/excel/COMPLETED?token=<TOKEN>
→ Tải file Orders_COMPLETED_1704067200000.xlsx
```

### **In PDF**
```bash
GET /api/admin/orders/pdf/xyz123?token=<TOKEN>
→ Mở/Tải PDF: Order_xyz123.pdf
```

---

## 🚀 Cách Sử Dụng

### **Bước 1: Khởi Động Server**
```bash
cd server
npm install    # Đã cài đặt pdfkit, exceljs
node index.js
```

### **Bước 2: Khởi Động Admin Client**
```bash
cd client-admin/client-admin
npm install
npm start
```

### **Bước 3: Đăng Nhập Admin**
```
URL: http://localhost:3000
Username: admin
Password: 123456 (hoặc tùy vào cấu hình)
```

### **Bước 4: Vào "QUẢN LÝ ĐƠN HÀNG"**
- Nếu MainComponent có nút menu cho Order
- Nếu không có, thêm: `<Link to="/orders">Quản Lý Đơn Hàng</Link>`

---

## 🎯 Tính Năng Tiền Lươn Được Nâng Cấp

| Tính Năng | Trước | Sau |
|-----------|-------|-----|
| Xem chi tiết | Cơ bản (5 field) | Đầy đủ (10+ field) |
| Trạng thái | 3 (PENDING, APPROVED, CANCELED) | 7 (thêm PREPARING, SHIPPING, COMPLETED, REFUND) |
| Cập nhật đơn | Chỉ trạng thái | Hoàn chỉnh (trạng thái, ghi chú, giá, v.v) |
| Lọc | Tìm kiếm chữ | Lọc trạng thái + Tìm kiếm |
| In hóa đơn | ❌ Không có | ✅ PDF đầy đủ thông tin |
| Xuất Excel | ❌ Không có | ✅ Excel thống kê theo trạng thái |
| Ghi chú | ❌ Không có | ✅ Ghi chú nội bộ cho nhân viên |
| Thanh toán | ❌ Chỉ có total | ✅ Tách: subtotal, discount, ship, total |
| Địa chỉ | ❌ Không có | ✅ Có thể chỉnh sửa |

---

## ✅ Checklist Triển Khai

- [x] Cập nhật MongoDB schema (OrderSchema + 7 field mới)
- [x] Cập nhật OrderDAO (5 method mới)
- [x] Tạo PdfUtil.js (tạo PDF hóa đơn)
- [x] Tạo ExcelUtil.js (xuất Excel)
- [x] Cập nhật admin API (7 endpoint mới)
- [x] Cập nhật customer API (checkout + fields mới)
- [x] Cập nhật OrderComponent.js (lọc, sắp xếp, xuất)
- [x] Cập nhật OrderDetailComponent.js (form đầy đủ, PDF, Excel)
- [x] Cập nhật CSS (styling toàn bộ)
- [x] Cài npm packages (pdfkit, exceljs)

---

## 🐛 Troubleshooting

**1. PDF không xuất được**
- Kiểm tra: `const PdfUtil = require('../utils/PdfUtil');` trong admin.js
- Đảm bảo pdfkit cài đặt: `npm list pdfkit`

**2. Excel export lỗi**
- Kiểm tra: `const ExcelUtil = require('../utils/ExcelUtil');` trong admin.js
- Đảm bảo exceljs cài đặt: `npm list exceljs`

**3. Cập nhật order không lưu**
- Check endpoint: PUT /api/admin/orders/update/:id
- Kiểm tra token JWT hợp lệ
- Xem console server: có error không?

**4. Dropdown trạng thái không hiển thị**
- Kiểm tra: `getAvailableStatusTransitions()` trong OrderDetailComponent
- Verify trạng thái hiện tại đúng

---

## 📞 Hỗ Trợ

Nếu có vấn đề, kiểm tra:
1. Server console: `node index.js` → có error?
2. Browser console: F12 → Network tab → API call status?
3. Database: Đơn hàng có được cập nhật?
4. Token: Hết hạn?

---

Hệ thống đã sẵn sàng! Bắt đầu từ "QUẢN LÝ ĐƠN HÀNG" 🚀
