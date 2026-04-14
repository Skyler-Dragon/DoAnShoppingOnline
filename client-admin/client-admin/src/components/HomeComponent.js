import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import '../styles/HomeComponent.css';

class Home extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      stats: {
        revenue: 0,
        totalOrders: 0,
        newCustomers: 0,
        totalProducts: 0
      },
      pendingOrders: [],
      returnRequests: [],
      lowStockItems: [],
      topSellers: [],
      loading: true
    };
  }

  componentDidMount() {
    this.loadDashboardData();
  }

  loadDashboardData = async () => {
    try {
      const config = { headers: { 'x-access-token': this.context.token } };
      
      // Fetch all data in parallel
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        axios.get('/api/admin/orders', config),
        axios.get('/api/admin/customers', config),
        axios.get('/api/admin/products', config)
      ]);

      const orders = ordersRes.data || [];
      const customers = customersRes.data || [];
      const products = productsRes.data || [];

      // Calculate stats
      const revenue = orders
        .filter(o => o.status === 'COMPLETED')
        .reduce((sum, o) => sum + (o.total || 0), 0);

      const totalOrders = orders.length;
      const newCustomers = customers.length;
      const totalProducts = products.length;

      // Get pending orders (top 3, newest first)
      const pendingOrders = orders
        .filter(o => o.status === 'PENDING')
        .sort((a, b) => new Date(b.cdate) - new Date(a.cdate))
        .slice(0, 3)
        .map(o => ({
          id: o._id,
          customer: o.customer?.name || 'N/A',
          amount: o.total * 26000, // Convert USD to VND
          time: this.getTimeAgo(o.cdate)
        }));

      // Get return/refund requests
      const returnRequests = orders
        .filter(o => o.status === 'REFUND_REQUESTED')
        .slice(0, 3)
        .map(o => ({
          id: o._id,
          customer: o.customer?.name || 'N/A',
          reason: 'Yêu cầu đổi/trả',
          product: o.items?.[0]?.product?.name || 'Sản phẩm'
        }));

      // Get low stock items (stock < 10)
      const lowStockItems = products
        .filter(p => p.quantity && p.quantity < 10)
        .sort((a, b) => (a.quantity || 0) - (b.quantity || 0))
        .slice(0, 4)
        .map(p => ({
          product: p.name,
          size: 'Một Size',
          stock: p.quantity || 0
        }));

      // Get top sellers (sorted by isSales or hot products)
      const topSellers = products
        .filter(p => p.isSales === 1 || p.isHot === 1)
        .sort((a, b) => (b.quantity || 0) - (a.quantity || 0))
        .slice(0, 5)
        .map((p, idx) => ({
          rank: idx + 1,
          product: p.name,
          stock: p.quantity || 0,
          sales: Math.floor((p.quantity || 0) * 0.5) // Tính estimate sales
        }));

      this.setState({
        stats: {
          revenue,
          totalOrders,
          newCustomers,
          totalProducts
        },
        pendingOrders,
        returnRequests,
        lowStockItems,
        topSellers,
        loading: false
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.setState({ loading: false });
    }
  };

  getTimeAgo = (timestamp) => {
    const now = new Date();
    const date = new Date(timestamp);
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Vừa xong';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
    return `${Math.floor(seconds / 86400)} ngày trước`;
  };

  formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(value);
  }

  render() {
    const { stats, pendingOrders, returnRequests, lowStockItems, topSellers, loading } = this.state;

    if (loading) {
      return (
        <div className="home-container">
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Đang tải dữ liệu...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="home-container">
        <div className="dashboard-header">
          <h1>Bảng Điều Khiển</h1>
          <p className="time-filter">Hôm nay</p>
        </div>

        {/* Overview Statistics Section */}
        <div className="stats-section">
          <div className="stat-card revenue">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <p className="stat-label">Doanh Thu</p>
              <h3 className="stat-value">{this.formatCurrency(stats.revenue)}</h3>
            </div>
          </div>

          <div className="stat-card orders">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <p className="stat-label">Tổng Số Đơn Hàng</p>
              <h3 className="stat-value">{stats.totalOrders}</h3>
            </div>
          </div>

          <div className="stat-card customers">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <p className="stat-label">Khách Hàng</p>
              <h3 className="stat-value">{stats.newCustomers}</h3>
            </div>
          </div>

          <div className="stat-card products">
            <div className="stat-icon">🛍️</div>
            <div className="stat-content">
              <p className="stat-label">Tổng Sản Phẩm</p>
              <h3 className="stat-value">{stats.totalProducts}</h3>
            </div>
          </div>
        </div>

        {/* Immediate Tasks Section */}
        <div className="tasks-section">
          <div className="task-column">
            <div className="section-header">
              <h2>📋 Đơn Chờ Xác Nhận</h2>
              <span className="count-badge">{pendingOrders.length}</span>
            </div>
            <div className="task-list">
              {pendingOrders.length > 0 ? (
                <>
                  {pendingOrders.map(order => (
                    <div key={order.id} className="task-item">
                      <div className="task-info">
                        <p className="task-title">{order.customer}</p>
                        <p className="task-id">Mã: {order.id}</p>
                      </div>
                      <div className="task-meta">
                        <p className="task-amount">{this.formatCurrency(order.amount)}</p>
                        <p className="task-time">{order.time}</p>
                      </div>
                    </div>
                  ))}
                  <button className="view-more-btn">Xem Tất Cả →</button>
                </>
              ) : (
                <p style={{ padding: '15px', color: '#999' }}>Không có đơn chờ xác nhận</p>
              )}
            </div>
          </div>

          <div className="task-column">
            <div className="section-header">
              <h2>🔄 Đơn Đổi/Trả</h2>
              <span className="count-badge alert">{returnRequests.length}</span>
            </div>
            <div className="task-list">
              {returnRequests.length > 0 ? (
                <>
                  {returnRequests.map(req => (
                    <div key={req.id} className="task-item alert-item">
                      <div className="task-info">
                        <p className="task-title">{req.customer}</p>
                        <p className="task-reason">{req.product}</p>
                      </div>
                      <div className="task-meta">
                        <span className="alert-badge">{req.reason}</span>
                      </div>
                    </div>
                  ))}
                  <button className="view-more-btn">Xem Tất Cả →</button>
                </>
              ) : (
                <p style={{ padding: '15px', color: '#999' }}>Không có yêu cầu đổi/trả</p>
              )}
            </div>
          </div>
        </div>

        {/* Warehouse & Product Alerts Section */}
        <div className="alerts-section">
          <div className="alert-column">
            <div className="section-header warning">
              <h2>⚠️ Sắp Hết Hàng</h2>
            </div>
            <div className="alert-list">
              {lowStockItems.length > 0 ? (
                lowStockItems.map((item, idx) => (
                  <div key={idx} className="alert-item-row low-stock">
                    <div className="item-name">
                      <p className="product-name">{item.product}</p>
                      <p className="product-detail">Size: {item.size}</p>
                    </div>
                    <div className="stock-badge critical">
                      Còn {item.stock}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ padding: '15px', color: '#999' }}>Tất cả sản phẩm đều có đủ hàng</p>
              )}
            </div>
          </div>

          <div className="alert-column">
            <div className="section-header success">
              <h2>⭐ Top 5 Bán Chạy</h2>
            </div>
            <div className="bestseller-list">
              {topSellers.length > 0 ? (
                topSellers.map(item => (
                  <div key={item.rank} className="bestseller-item">
                    <div className="rank-badge">#{item.rank}</div>
                    <div className="bestseller-info">
                      <p className="product-name">{item.product}</p>
                      <p className="sales-info">Đã bán: {item.sales} | Tồn: {item.stock}</p>
                    </div>
                    <div className="sales-chart">
                      <div className="chart-bar" style={{ width: `${(item.sales / Math.max(...topSellers.map(s => s.sales), 1)) * 100}%` }}></div>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ padding: '15px', color: '#999' }}>Không có dữ liệu bán hàng</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Home;
