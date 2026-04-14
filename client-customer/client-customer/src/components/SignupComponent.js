import axios from 'axios';
import React, { Component } from 'react';
import '../styles/SignupComponent.css';

class Signup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      txtUsername: '',
      txtPassword: '',
      txtName: '',
      txtPhone: '',
      txtEmail: '',
      customers: [],
      currentCustomerIndex: 0
    };
  }

  componentDidMount() {
    this.apiGetCustomers();
  }

  componentDidUpdate(prevProps, prevState) {
    // Auto rotate customers every 5 seconds
    if (prevState.customers !== this.state.customers && this.state.customers.length > 0) {
      this.startCustomerRotation();
    }
  }

  startCustomerRotation() {
    if (this.rotationInterval) {
      clearInterval(this.rotationInterval);
    }

    this.rotationInterval = setInterval(() => {
      this.setState((prevState) => ({
        currentCustomerIndex: (prevState.currentCustomerIndex + 1) % prevState.customers.length
      }));
    }, 5000);
  }

  componentWillUnmount() {
    if (this.rotationInterval) {
      clearInterval(this.rotationInterval);
    }
  }

  apiGetCustomers() {
    axios.get('http://localhost:3000/api/customer/all')
      .then((res) => {
        const result = res.data;
        this.setState({ customers: result });
      })
      .catch((err) => {
        console.error(err);
        // Fallback: Use dummy data if API fails
        this.setState({
          customers: [
            { name: 'Nguyễn Văn A', email: 'nguyenvana@gmail.com', createdAt: '2024-01-15', lastPurchase: '2024-04-10' },
            { name: 'Trần Thị B', email: 'tranthib@gmail.com', createdAt: '2024-02-20', lastPurchase: '2024-04-08' },
            { name: 'Phạm Minh C', email: 'phamminhc@gmail.com', createdAt: '2024-03-05', lastPurchase: '2024-04-12' },
            { name: 'Hoàng Đức D', email: 'hoangducd@gmail.com', createdAt: '2024-01-10', lastPurchase: '2024-04-11' },
            { name: 'Lê Thu E', email: 'lethue@gmail.com', createdAt: '2024-03-18', lastPurchase: '2024-04-09' }
          ]
        });
      });
  }

  btnSignupClick = (e) => {
    e.preventDefault();
    const { txtUsername, txtPassword, txtName, txtPhone, txtEmail } = this.state;

    if (txtUsername && txtPassword && txtName && txtPhone && txtEmail) {
      const account = { 
        username: txtUsername, 
        password: txtPassword, 
        name: txtName, 
        phone: txtPhone, 
        email: txtEmail 
      };
      this.apiSignup(account);
    } else {
      alert('Please input all information');
    }
  };

  apiSignup(account) {
    axios.post('http://localhost:3000/api/customer/signup', account)
      .then((res) => {
        const result = res.data;
        alert(result.message);
      })
      .catch((err) => {
        console.error(err);
        alert('SERVER ERROR !');
      });
  }

  render() {
    const customersList = this.state.customers.map((customer, index) => (
      <div key={index} className="customer-card">
        <div className="customer-card-header">
          <div className="customer-name">{customer.name}</div>
        </div>
        <div className="customer-card-body">
          <div className="customer-info-row">
            <span className="info-label">Email:</span>
            <span className="info-value">{customer.email}</span>
          </div>
          <div className="customer-info-row">
            <span className="info-label">Signup Date:</span>
            <span className="info-value">{customer.createdAt || 'N/A'}</span>
          </div>
          <div className="customer-info-row">
            <span className="info-label">Last Purchase:</span>
            <span className="info-value">{customer.lastPurchase || 'N/A'}</span>
          </div>
        </div>
      </div>
    ));

    // Show current customer with animation
    const displayCustomer = customersList.length > 0 ? customersList[this.state.currentCustomerIndex] : null;

    return (
      <div className="signup-wrapper">
        <div className="signup-info-section">
          <div className="info-content">
            <h3 style={{color: '#00d4d4', fontSize: '1.5rem', marginBottom: '20px'}}>Active Users</h3>
            <div className="customers-list">
              <div className="customer-slide-container" key={this.state.currentCustomerIndex}>
                {displayCustomer}
              </div>
            </div>
          </div>
        </div>
        
        <div className="signup-form-section">
          <div className="align-center">
            <h2 className="text-center">SIGN-UP</h2>
            <form onSubmit={this.btnSignupClick}>
          <table className="align-center">
            <tbody>
              <tr>
                <td>Username</td>
                <td>
                  <input 
                    type="text" 
                    value={this.state.txtUsername} 
                    onChange={(e) => this.setState({ txtUsername: e.target.value })} 
                  />
                </td>
              </tr>
              <tr>
                <td>Password</td>
                <td>
                  <input 
                    type="password" 
                    value={this.state.txtPassword} 
                    onChange={(e) => this.setState({ txtPassword: e.target.value })} 
                  />
                </td>
              </tr>
              <tr>
                <td>Name</td>
                <td>
                  <input 
                    type="text" 
                    value={this.state.txtName} 
                    onChange={(e) => this.setState({ txtName: e.target.value })} 
                  />
                </td>
              </tr>
              <tr>
                <td>Phone</td>
                <td>
                  <input 
                    type="tel" 
                    value={this.state.txtPhone} 
                    onChange={(e) => this.setState({ txtPhone: e.target.value })} 
                  />
                </td>
              </tr>
              <tr>
                <td>Email</td>
                <td>
                  <input 
                    type="email" 
                    value={this.state.txtEmail} 
                    onChange={(e) => this.setState({ txtEmail: e.target.value })} 
                  />
                </td>
              </tr>
              <tr>
                <td></td>
                <td>
                  <input type="submit" value="SIGN-UP" />
                </td>
              </tr>
            </tbody>
          </table>
        </form>
          </div>
        </div>
      </div>
    );
  }
}

export default Signup;