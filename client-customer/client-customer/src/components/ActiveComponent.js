import axios from 'axios';
import React, { Component } from 'react';
import '../styles/ActiveComponent.css';

class Active extends Component {
  constructor(props) {
    super(props);
    this.state = {
      txtID: '',
      txtToken: ''
    };
  }

  btnActiveClick = (e) => {
    e.preventDefault();
    const { txtID, txtToken } = this.state;

    if (txtID && txtToken) {
      this.apiActive(txtID, txtToken);
    } else {
      alert('Please input ID and Token');
    }
  };

  apiActive(id, token) {
    const body = { id: id, token: token };
    axios.post('http://localhost:3000/api/customer/active', body)
      .then((res) => {
        const result = res.data;
        if (result) {
          alert('OK BABY !');
        } else {
          alert('SORRY BABY !');
        }
      })
      .catch((err) => {
        console.error(err);
        alert('SERVER ERROR !');
      });
  }

  render() {
    return (
      <div className="active-wrapper">
        <div className="active-form-container">
          <h2 className="text-center">ACTIVE ACCOUNT</h2>
          <form onSubmit={this.btnActiveClick}>
            <table>
              <tbody>
                <tr>
                  <td>ID</td>
                  <td>
                    <input 
                      type="text" 
                      value={this.state.txtID} 
                      onChange={(e) => this.setState({ txtID: e.target.value })} 
                    />
                  </td>
                </tr>
                <tr>
                  <td>Token</td>
                  <td>
                    <input 
                      type="text" 
                      value={this.state.txtToken} 
                      onChange={(e) => this.setState({ txtToken: e.target.value })} 
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <input type="submit" value="ACTIVE" />
          </form>
        </div>
      </div>
    );
  }
}

export default Active;