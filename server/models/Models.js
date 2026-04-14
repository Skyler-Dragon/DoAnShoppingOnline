const mongoose = require('mongoose');

// Schemas
const AdminSchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    username: String,
    password: String
  },
  { versionKey: false }
);

const CategorySchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: String,
    parentCategoryId: mongoose.Schema.Types.ObjectId  // null if main category
  },
  { versionKey: false }
);

const CustomerSchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    username: String,
    password: String,
    name: String,
    phone: String,
    email: String,
    active: Number,
    token: String
  },
  { versionKey: false }
);

const ProductSchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: String,
    price: Number,
    image: String,
    cdate: Number,
    category: CategorySchema,
    parentCategory: CategorySchema  // main category (optional)
  },
  { versionKey: false }
);

const ItemSchema = mongoose.Schema(
  {
    product: ProductSchema,
    quantity: Number
  },
  { versionKey: false, _id: false }
);

const OrderSchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    cdate: Number,
    total: Number,
    subtotal: Number,
    discount: Number,
    shippingFee: Number,
    status: String,
    paymentMethod: String,
    deliveryAddress: String,
    customer: CustomerSchema,
    items: [ItemSchema],
    notes: String,
    cancelReason: String,
    refundStatus: String,
    udate: Number
  },
  { versionKey: false }
);

const InvoiceSchema = mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    invoiceNo: String,              // e.g., INV-2024-001
    order: OrderSchema,              // Reference to order details
    customer: CustomerSchema,        // Customer info
    items: [ItemSchema],             // Items from order
    subtotal: Number,                // Subtotal before discount
    discount: Number,                // Discount amount
    shippingFee: Number,             // Shipping fee
    total: Number,                   // Final total
    cdate: Number,                   // Invoice creation date (from order)
    approvalDate: Number,            // When admin approved
    approvalAdmin: String,           // Admin username who approved
    status: String,                  // PENDING, APPROVED, PAID, CANCELLED
    paymentMethod: String,           // COD, etc.
    deliveryAddress: String,         // Delivery address
    notes: String,                   // Admin notes
    udate: Number                    // Last update date
  },
  { versionKey: false }
);

// Models
const Admin = mongoose.model('Admin', AdminSchema);
const Category = mongoose.model('Category', CategorySchema);
const Customer = mongoose.model('Customer', CustomerSchema);
const Product = mongoose.model('Product', ProductSchema);
const Order = mongoose.model('Order', OrderSchema);
const Invoice = mongoose.model('Invoice', InvoiceSchema);

module.exports = {
  Admin,
  Category,
  Customer,
  Product,
  Order,
  Invoice
};
