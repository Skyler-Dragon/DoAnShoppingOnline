# 📧 Hướng dẫn cấu hình Email Outlook

## ✅ Đã cập nhật

- ✅ EmailUtil.js - Hỗ trợ Outlook
- ✅ MyConstants.js - Cấu hình Outlook
- ✅ Admin API - Gửi email khi vô hiệu hóa tài khoản

## 🔐 Bước cấu hình Outlook App Password

### Bước 1: Bật Xác thực nhiều yếu tố (MFA)
1. Truy cập: https://account.microsoft.com/
2. Chọn **Cài đặt bảo mật** → **Xác thực bổ sung**
3. Thiết lập Xác thực đa yếu tố (Microsoft Authenticator hoặc SMS)

### Bước 2: Tạo App Password
1. Truy cập: https://account.microsoft.com/security-settings/app-passwords
2. Chọn loại ứng dụng: **Mail** hoặc **Other (custom)**
3. Chọn loại thiết bị: **Windows (hoặc tùy chỉnh)**
4. Nhấn **Tạo**
5. Microsoft sẽ cung cấp **16 ký tự mật khẩu**

### Bước 3: Cập nhật mật khẩu
1. Mở file: `server/utils/MyConstants.js`
2. Tìm dòng:
   ```javascript
   EMAIL_PASS: 'YOUR_APP_PASSWORD_HERE',
   ```
3. Thay thế bằng App Password từ Outlook (ví dụ):
   ```javascript
   EMAIL_PASS: 'abcd efgh ijkl mnop',
   ```

## 📝 Email sẽ được gửi khi:

### 1. **Đăng ký tài khoản**
- Gửi email xác thực với ID + Token

### 2. **Quản trị viên vô hiệu hóa tài khoản**
- API: `PUT /api/admin/customers/deactive/:id`
- Email: Thông báo tài khoản đã bị deactivate
- Nội dung chuyên nghiệp với HTML formatting

### 3. **Gửi email xác thực lại**
- API: `GET /api/admin/customers/sendmail/:id`
- Gửi lại email xác thực nếu cần

## 🧪 Kiểm tra kết nối

Sau khi cập nhật mật khẩu:

```bash
# Khởi động lại server
npm start
```

Kiểm tra log console:
```
[EmailUtil] Sending verification email to: example@vanlanguni.vn
✅ Verification email sent successfully
```

## ⚠️ Lỗi phổ biến

| Lỗi | Nguyên nhân | Giải pháp |
|-----|-----------|----------|
| `Invalid login credentials` | Mật khẩu sai hoặc hết hạn | Tạo lại App Password mới |
| `550.4.7.139 - Throttling limit exceeded` | Gửi quá nhiều email | Đợi một vài phút, thử lại |
| `ENOTFOUND smtp.outlook.com` | Mạng không kết nối | Kiểm tra internet connection |
| `Error: connect ECONNREFUSED` | Email service không trả lời | Chờ server Outlook khôi phục |

## 📞 Hỗ trợ email Outlook

- **Outlook.com**: Sử dụng Xác thực bổ sung + App Password
- **Microsoft 365**: Có thể cần config khác (liên hệ admin)
- **Corporate Email**: Liên hệ IT department

---

**Cập nhật lần cuối**: 14/04/2026
