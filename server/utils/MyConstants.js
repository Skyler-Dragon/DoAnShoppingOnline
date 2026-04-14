const MyConstants = {
  DB_SERVER: 'cluster.8wrx3ze.mongodb.net',
  DB_USER: 'quanghaquach679_db_user',
  DB_PASS: 'E5O0fqOsRmzqo5uX',
  DB_DATABASE: 'ShoppingOnline',

  // Email: Mock mode (không gửi email thực sự)
  EMAIL_SERVICE: 'mock',
  EMAIL_USER: 'noreply@shoppingonline.com',
  EMAIL_PASS: 'mock',

  JWT_SECRET: '182ea07cfb84bd2283bea399d66c3a07630a3e46b75a0e32a098227e34c7a14887aea395dc7b3b7ca42b90f303f31b1e5caf8130da562d78faf807c98a9d488a',
  JWT_EXPIRES: '360000' // in milliseconds
};

module.exports = MyConstants;

//mongodb+srv://quanghaquach679_db_user:E5O0fqOsRmzqo5uX@cluster.8wrx3ze.mongodb.net/