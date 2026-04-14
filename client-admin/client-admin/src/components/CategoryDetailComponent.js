import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';

class CategoryDetail extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      txtID: '',
      txtName: '',
      isSubCategory: false // Toggle for main/sub category mode
    };
  }

  render() {
    const isSub = this.state.isSubCategory;
    const hasMainCat = this.props.mainCat && this.props.mainCat._id;

    return (
      <div className="category-detail-form">
        <h2 className="detail-title">
          {this.state.txtID ? 'SỬA CHỮA DANH MỤC' : 'THÊM DANH MỤC MỚI'}
        </h2>

        <div className="mode-toggle">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={isSub}
              onChange={(e) => {
                this.setState({ isSubCategory: e.target.checked, txtID: '', txtName: '' });
              }}
              disabled={!hasMainCat && isSub}
            />
            <span className="toggle-text">
              {isSub ? 'Danh mục con' : 'Danh mục chính'}
            </span>
          </label>
          {isSub && hasMainCat && (
            <p className="sub-info">Danh mục cha: <strong>{this.props.mainCat.name}</strong></p>
          )}
        </div>

        <form className="detail-form">
          <div className="form-group">
            <label>Mã</label>
            <input
              type="text"
              value={this.state.txtID}
              readOnly={true}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Tên</label>
            <input
              type="text"
              value={this.state.txtName}
              onChange={(e) => {
                this.setState({ txtName: e.target.value });
              }}
              className="form-input"
              placeholder={isSub ? 'Nhập tên danh mục con' : 'Nhập tên danh mục'}
            />
          </div>

          <div className="button-group">
            <button
              type="submit"
              className="btn btn-add"
              onClick={(e) => this.btnAddClick(e)}
              disabled={!this.state.txtName}
            >
              <span className="btn-icon">+</span>
              {isSub ? 'THÊM CON' : 'THÊM CHÍNH'}
            </button>
            <button
              type="submit"
              className="btn btn-update"
              onClick={(e) => this.btnUpdateClick(e)}
              disabled={!this.state.txtID}
            >
              <span className="btn-icon">✎</span>
              CẬP NHẬT
            </button>
            <button
              type="submit"
              className="btn btn-delete"
              onClick={(e) => this.btnDeleteClick(e)}
              disabled={!this.state.txtID}
            >
              <span className="btn-icon">✕</span>
              XÓA
            </button>
          </div>
        </form>
      </div>
    );
  }

  componentDidUpdate(prevProps) {
    if (this.props.item !== prevProps.item) {
      if (this.props.item) {
        const isSub = this.props.mainCat && this.props.mainCat._id === this.props.item.parentCategoryId;
        this.setState({
          txtID: this.props.item._id,
          txtName: this.props.item.name,
          isSubCategory: isSub
        });
      }
    }
  }

  // ================= EVENT HANDLERS =================
  btnAddClick(e) {
    e.preventDefault();
    const name = this.state.txtName;

    if (!name) {
      alert('Please enter category name');
      return;
    }

    if (this.state.isSubCategory) {
      // Add sub-category
      if (!this.props.mainCat || !this.props.mainCat._id) {
        alert('Please select a main category first');
        return;
      }
      this.apiAddSubCategory(name);
    } else {
      // Add main category
      this.apiAddMainCategory(name);
    }
  }

  btnUpdateClick(e) {
    e.preventDefault();
    const id = this.state.txtID;
    const name = this.state.txtName;

    if (!id) {
      alert('Please select a category to update');
      return;
    }

    if (!name) {
      alert('Please enter category name');
      return;
    }

    this.apiUpdateCategory(id, name);
  }

  btnDeleteClick(e) {
    e.preventDefault();
    if (window.confirm('ARE YOU SURE ?')) {
      const id = this.state.txtID;
      if (id) {
        this.apiDeleteCategory(id);
      } else {
        alert('Please select a category to delete');
      }
    }
  }

  // ================= APIS =================
  apiAddMainCategory(name) {
    const config = { headers: { 'x-access-token': this.context.token } };
    const data = { name: name };

    axios.post('/api/admin/categories', data, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('Main category added successfully!');
        this.setState({ txtID: '', txtName: '', isSubCategory: false });
        this.props.updateCategories(result);
      } else {
        alert('Failed to add category');
      }
    });
  }

  apiAddSubCategory(name) {
    const config = { headers: { 'x-access-token': this.context.token } };
    const parentID = this.props.mainCat._id;
    const data = { name: name };

    axios.post(`/api/admin/categories/${parentID}/sub`, data, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('Sub-category added successfully!');
        this.setState({ txtID: '', txtName: '' });
        this.props.updateCategories(result);
      } else {
        alert('Failed to add sub-category');
      }
    });
  }

  apiUpdateCategory(id, name) {
    const config = { headers: { 'x-access-token': this.context.token } };
    const data = { name: name };

    axios.put(`/api/admin/categories/${id}`, data, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('Category updated successfully!');
        this.setState({ txtID: '', txtName: '', isSubCategory: false });
        this.props.updateCategories(result);
      } else {
        alert('Failed to update category');
      }
    });
  }

  apiDeleteCategory(id) {
    const config = { headers: { 'x-access-token': this.context.token } };
    axios
      .delete('/api/admin/categories/' + id, config)
      .then((res) => {
        const result = res.data;
        if (result) {
          alert('Category deleted successfully!');
          this.setState({ txtID: '', txtName: '', isSubCategory: false });
          this.props.updateCategories(result);
        } else {
          alert('Failed to delete category');
        }
      });
  }

  apiGetCategories() {
    const config = { headers: { 'x-access-token': this.context.token } };
    axios.get('/api/admin/categories', config).then((res) => {
      const result = res.data;
      this.props.updateCategories(result);
    });
  }
}

export default CategoryDetail;
