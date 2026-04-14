const EmailUtil = {
  // Mock: Gửi email xác thực đăng ký (không thực sự gửi)
  send(email, id, token) {
    console.log('📧 [Mock Email] Verification email to:', email);
    console.log('   ID:', id);
    console.log('   Token:', token);
    
    return new Promise(function (resolve) {
      // Giả lập gửi email - luôn thành công
      setTimeout(() => {
        console.log('✅ [Mock Email] Email sent successfully to:', email);
        resolve(true);
      }, 500);
    });
  },

  // Mock: Gửi email thông báo tài khoản đã bị vô hiệu hóa
  sendDisableNotification(email, customerName) {
    console.log('📧 [Mock Email] Disable notification to:', email);
    console.log('   Customer:', customerName);
    
    return new Promise(function (resolve) {
      // Giả lập gửi email - luôn thành công
      setTimeout(() => {
        console.log('✅ [Mock Email] Disable notification sent successfully to:', email);
        resolve(true);
      }, 500);
    });
  }
};

module.exports = EmailUtil;