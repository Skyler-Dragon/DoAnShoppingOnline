import React, { Component } from 'react';
import MyContext from './MyContext';

class MyProvider extends Component {
  constructor(props) {
    super(props);

    this.state = {
      // global state
      // variables
      token: '',
      username: '',
      searchQuery: '',
      // functions
      setToken: this.setToken,
      setUsername: this.setUsername,
      setSearchQuery: this.setSearchQuery
    };
  }

  setToken = (value) => {
    this.setState({ token: value });
  };

  setUsername = (value) => {
    this.setState({ username: value });
  };

  setSearchQuery = (value) => {
    this.setState({ searchQuery: value });
  };

  render() {
    return (
      <MyContext.Provider value={this.state}>
        {this.props.children}
      </MyContext.Provider>
    );
  }
}

export default MyProvider;
