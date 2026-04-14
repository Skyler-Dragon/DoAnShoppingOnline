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
      txtType: ''
    };
  }

  render() {
    const item = this.props.item;
    const mainCat = this.props.mainCat;

    if (!item && !mainCat) {
      return (
        <div className="category-detail-container">
          <h2>Chọn một danh mục</h2>
          <p>Nhấp vào danh mục để xem chi tiết</p>
        </div>
      );
    }

    return (
      <div className="category-detail-container">
        <h2 className="detail-title">CHI TIẾT DANH MỤC</h2>
        
        {mainCat && (
          <div className="main-category-info">
            <h3>Danh mục chính</h3>
            <p><strong>Tên:</strong> {mainCat.name}</p>
            <p><strong>Mã:</strong> <code>{mainCat._id}</code></p>
          </div>
        )}

        {item && (
          <div className="sub-category-info">
            <h3>{mainCat ? 'Danh mục con' : 'Danh mục'}</h3>
            <table className="detail-table">
              <tbody>
                <tr>
                  <td className="label-cell">Mã:</td>
                  <td className="value-cell"><code>{item._id}</code></td>
                </tr>
                <tr>
                  <td className="label-cell">Tên:</td>
                  <td className="value-cell"><strong>{item.name}</strong></td>
                </tr>
                <tr>
                  <td className="label-cell">Loại:</td>
                  <td className="value-cell">
                    {mainCat ? 'Danh mục con' : 'Danh mục chính'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {!item && mainCat && (
          <div className="empty-state">
            <p>Select a sub-category to view details</p>
          </div>
        )}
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
          txtType: isSub ? 'Sub-Category' : 'Main Category'
        });
      }
    }
  }
}

export default CategoryDetail;
