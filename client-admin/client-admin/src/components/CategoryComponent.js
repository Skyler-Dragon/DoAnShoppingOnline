import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';
import CategoryDetail from './CategoryDetailComponent';
import '../styles/CategoryComponent.css';

class Category extends Component {
  static contextType = MyContext; // dùng this.context để truy cập global state

  constructor(props) {
    super(props);
    this.state = {
      mainCategories: [],
      subCategories: [],
      itemSelected: null,
      selectedMainCat: null,
      loading: false,
      error: ''
    };
  }

  render() {
    const searchQuery = this.context.searchQuery.toLowerCase();
    
    // Main categories rows
    const mainCates = this.state.mainCategories
      .filter((item) => {
        return (
          item._id.toLowerCase().includes(searchQuery) ||
          item.name.toLowerCase().includes(searchQuery)
        );
      })
      .map((item) => {
        const isSelected = this.state.selectedMainCat && this.state.selectedMainCat._id === item._id;
        return (
          <tr
            key={item._id}
            className={`datatable ${isSelected ? 'selected' : ''}`}
            onClick={() => this.trMainCatClick(item)}
            style={{ 
              backgroundColor: isSelected ? '#e3f2fd' : 'transparent',
              cursor: 'pointer',
              fontWeight: isSelected ? 'bold' : 'normal'
            }}
          >
            <td>{item._id}</td>
            <td>{item.name}</td>
            <td style={{ color: '#2196F3' }}>Main</td>
          </tr>
        );
      });

    // Sub-categories rows (only show when a main category is selected)
    const subCates = this.state.selectedMainCat
      ? this.state.subCategories
          .filter((item) => {
            return (
              item._id.toLowerCase().includes(searchQuery) ||
              item.name.toLowerCase().includes(searchQuery)
            );
          })
          .map((item) => {
            const isSelected = this.state.itemSelected && this.state.itemSelected._id === item._id;
            return (
              <tr
                key={item._id}
                className={`datatable ${isSelected ? 'selected' : ''}`}
                onClick={() => this.trSubCatClick(item)}
                style={{ 
                  backgroundColor: isSelected ? '#fff3e0' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <td>└─ {item._id}</td>
                <td>└─ {item.name}</td>
                <td style={{ color: '#FF9800' }}>Sub</td>
              </tr>
            );
          })
      : [];

    return (
      <div className="category-container">
        <div className="category-left">
          <h2 className="category-title">DANH SÁCH DANH MỤC</h2>
          {this.state.error && (
            <div style={{ color: '#ff6b6b', padding: '10px', marginBottom: '10px', backgroundColor: '#ffe0e0', borderRadius: '4px' }}>
              {this.state.error}
            </div>
          )}
          {this.state.loading && (
            <div style={{ color: '#666', padding: '10px', marginBottom: '10px' }}>
              Đang tải danh mục...
            </div>
          )}
          {!this.state.loading && this.state.mainCategories.length === 0 && !this.state.error && (
            <div style={{ color: '#ff9800', padding: '10px', marginBottom: '10px' }}>
              Chưa có danh mục nào. Tạo một danh mục mới ở phán thóng tin chi tiết.
            </div>
          )}
          
          {/* Main Categories Table */}
          <table className="datatable" border="1">
            <tbody>
              <tr className="datatable">
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
              </tr>
              {mainCates}
            </tbody>
          </table>

          {/* Sub-Categories Section (appears below when a main category is selected) */}
          {this.state.selectedMainCat && (
            <div style={{ marginTop: '20px' }}>
              <h3 style={{ color: '#FF9800', marginBottom: '10px' }}>
                Sub-Categories of "{this.state.selectedMainCat.name}"
              </h3>
              <table className="datatable" border="1">
                <tbody>
                  <tr className="datatable">
                    <th>ID</th>
                    <th>Name</th>
                    <th>Type</th>
                  </tr>
                  {subCates.length > 0 ? (
                    subCates
                  ) : (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center', color: '#999', padding: '10px' }}>
                        No sub-categories. Create one using the form on the right.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="category-right">
          <CategoryDetail
            item={this.state.itemSelected}
            mainCat={this.state.selectedMainCat}
            updateCategories={this.updateCategories}
          />
        </div>
      </div>
    );
  }

  componentDidMount() {
    this.apiGetMainCategories();
  }

  // event handlers
  trMainCatClick(item) {
    this.setState({ selectedMainCat: item, itemSelected: null });
    this.apiGetSubCategories(item._id);
  }

  trSubCatClick(item) {
    this.setState({ itemSelected: item });
  }

  updateCategories = (categories) => {
    this.apiGetMainCategories();
  };

  // apis
  apiGetMainCategories() {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    this.setState({ loading: true, error: '' });

    axios
      .get('/api/admin/categories/main/all', config)
      .then((res) => {
        console.log('Main categories loaded:', res.data);
        this.setState({ mainCategories: res.data || [], loading: false });
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || error.message || 'Failed to load categories';
        console.error('Error fetching main categories:', errorMsg);
        this.setState({ 
          error: errorMsg,
          loading: false,
          mainCategories: []
        });
      });
  }

  apiGetSubCategories(parentID) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios
      .get(`/api/admin/categories/${parentID}/sub`, config)
      .then((res) => {
        console.log('Sub categories loaded:', res.data);
        this.setState({ subCategories: res.data || [] });
      })
      .catch((error) => {
        console.error('Error fetching sub categories:', error.message);
        this.setState({ subCategories: [] });
      });
  }
}

export default Category;
