import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import withRouter from '../utils/withRouter';
import '../styles/LoginComponent.css';

class Login extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      txtUsername: 'sonkk',
      txtPassword: '123',
      currentImageIndex: 0,
      isLoading: false,
      errorMessage: '',
      usernameError: '',
      passwordError: ''
    };
    this.carouselImages = [
      require('../picture/nguoi1.jpg'),
      require('../picture/nguoi2.jpg'),
      require('../picture/nguoi3.jpg'),
      require('../picture/nguoi4.jpg'),
      require('../picture/nguoi5.jpg'),
      require('../picture/nguoi6.jpg')
    ];
  }

  componentDidMount() {
    this.carouselInterval = setInterval(() => {
      this.setState((prevState) => ({
        currentImageIndex: (prevState.currentImageIndex + 1) % this.carouselImages.length
      }));
    }, 4000); // Change image every 4 seconds
  }

  componentWillUnmount() {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  }

  btnLoginClick = (e) => {
    e.preventDefault();
    const { txtUsername, txtPassword } = this.state;
    let usernameError = '';
    let passwordError = '';

    // Validation
    if (!txtUsername.trim()) {
      usernameError = 'Username is required';
    } else if (txtUsername.length < 3) {
      usernameError = 'Username must be at least 3 characters';
    }

    if (!txtPassword) {
      passwordError = 'Password is required';
    } else if (txtPassword.length < 3) {
      passwordError = 'Password must be at least 3 characters';
    }

    if (usernameError || passwordError) {
      this.setState({ usernameError, passwordError });
      return;
    }

    this.setState({ errorMessage: '', usernameError: '', passwordError: '' });
    const account = { username: txtUsername, password: txtPassword };
    this.apiLogin(account);
  };

  apiLogin(account) {
    this.setState({ isLoading: true });
    axios.post('http://localhost:3000/api/customer/login', account)
      .then((res) => {
        const result = res.data;
        if (result.success === true) {
          this.context.setToken(result.token);
          this.context.setCustomer(result.customer);
          this.props.navigate('/home');
        } else {
          this.setState({ 
            isLoading: false,
            errorMessage: result.message || 'Login failed. Please try again.' 
          });
        }
      })
      .catch((err) => {
        console.error(err);
        this.setState({ 
          isLoading: false,
          errorMessage: 'Server error. Please try again later.' 
        });
      });
  }

  prevImage = () => {
    this.setState((prevState) => ({
      currentImageIndex: (prevState.currentImageIndex - 1 + this.carouselImages.length) % this.carouselImages.length
    }));
  };

  nextImage = () => {
    this.setState((prevState) => ({
      currentImageIndex: (prevState.currentImageIndex + 1) % this.carouselImages.length
    }));
  };

  render() {
    const { usernameError, passwordError, errorMessage, isLoading } = this.state;
    return (
      <div className="login-container">
        <div className="carousel-section">
          <div className="carousel-controls">
            <button 
              className="carousel-arrow carousel-prev"
              onClick={() => this.prevImage()}
              title="Previous"
              disabled={isLoading}
            >
              ❮
            </button>
            
            <div className="carousel-wrapper">
              <img 
                src={this.carouselImages[this.state.currentImageIndex]} 
                alt="Carousel" 
                className="carousel-image" 
              />
            </div>
            
            <button 
              className="carousel-arrow carousel-next"
              onClick={() => this.nextImage()}
              title="Next"
              disabled={isLoading}
            >
              ❯
            </button>
          </div>
          
          <div className="carousel-dots">
            {this.carouselImages.map((_, index) => (
              <span 
                key={index} 
                className={`dot ${index === this.state.currentImageIndex ? 'active' : ''}`}
                onClick={() => this.setState({ currentImageIndex: index })}
              ></span>
            ))}
          </div>
        </div>
        
        <div className="login-form-section">
          <div className="login-card">
            <h2 className="login-title">CUSTOMER LOGIN</h2>
            
            {errorMessage && <div className="error-message">{errorMessage}</div>}
            
            <form className="login-form" onSubmit={this.btnLoginClick}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  className={`form-input ${usernameError ? 'input-error' : ''}`}
                  placeholder="Type your username"
                  value={this.state.txtUsername}
                  onChange={(e) => this.setState({ txtUsername: e.target.value, usernameError: '' })}
                  disabled={isLoading}
                />
                {usernameError && <span className="field-error">{usernameError}</span>}
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className={`form-input ${passwordError ? 'input-error' : ''}`}
                  placeholder="Type your password"
                  value={this.state.txtPassword}
                  onChange={(e) => this.setState({ txtPassword: e.target.value, passwordError: '' })}
                  disabled={isLoading}
                />
                {passwordError && <span className="field-error">{passwordError}</span>}
              </div>

              <div className="forgot-password">
                <a href="#forgot">Forgot password?</a>
              </div>

              <button 
                type="submit" 
                className={`login-btn ${isLoading ? 'loading' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
              
              <div className="signup-link">
                Don't have an account? <a href="#signup">Sign up here</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default withRouter(Login);