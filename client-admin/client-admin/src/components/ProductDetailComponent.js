import axios from 'axios';
import React, { Component } from 'react';
import MyContext from '../contexts/MyContext';

class ProductDetail extends Component {
  static contextType = MyContext;

  constructor(props) {
    super(props);
    this.state = {
      txtID: '',
      txtName: '',
      txtPrice: '',
      cmbMainCategory: '',
      cmbCategory: '',
      mainCategories: [],
      subCategories: [],
      imgProduct: '',
      loadingCategories: false,
      categoryError: ''
    };
  }

  render() {
    const mainCates = (this.state.mainCategories || [])
      .filter(item => item && item._id && item.name)
      .map((item) => (
        <option key={item._id} value={item._id}>
          {item.name}
        </option>
      ));

    const subCates = (this.state.subCategories || [])
      .filter(item => item && item._id && item.name)
      .map((item) => (
        <option key={item._id} value={item._id}>
          {item.name}
        </option>
      ));

    return (
      <div className="product-detail-form">
        <h2 className="detail-title">CHI TIẾT SẢN PHẨM</h2>
        
        <div className="image-preview-container">
          {this.state.imgProduct ? (
            <img 
              src={this.state.imgProduct} 
              alt="Product" 
              className="image-preview"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22250%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22100%22 height=%22250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22%23999%22%3EImage Not Found%3C/text%3E%3C/svg%3E';
              }}
            />
          ) : (
            <div className="image-placeholder">Chọn Hình Ảnh</div>
          )}
        </div>

        {this.state.categoryError && (
          <div style={{ color: '#ff6b6b', padding: '10px', marginBottom: '10px', backgroundColor: '#ffe0e0', borderRadius: '4px' }}>
            {this.state.categoryError}
          </div>
        )}

        <form className="detail-form">
          <div className="form-group">
            <label>ID</label>
            <input type="text" value={this.state.txtID} readOnly className="form-input" />
          </div>

          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={this.state.txtName}
              onChange={(e) => this.setState({ txtName: e.target.value })}
              className="form-input"
              placeholder="Ghi Tên Sản Phẩm"
            />
          </div>

          <div className="form-group">
            <label>Price</label>
            <input
              type="text"
              value={this.state.txtPrice}
              onChange={(e) => this.setState({ txtPrice: e.target.value })}
              className="form-input"
              placeholder="Ghi Giá Sản Phẩm"
            />
          </div>

          <div className="form-group">
            <label>Main Category</label>
            {this.state.loadingCategories && <small style={{ color: '#999' }}>Loading...</small>}
            <select
              value={this.state.cmbMainCategory}
              onChange={(e) => this.handleMainCategoryChange(e.target.value)}
              className="form-input"
              disabled={this.state.loadingCategories || this.state.mainCategories.length === 0}
            >
              <option value="">
                {this.state.mainCategories.length === 0 
                  ? '-- No main categories available --' 
                  : '-- Select Main Category --'}
              </option>
              {mainCates}
            </select>
            {this.state.mainCategories.length === 0 && !this.state.loadingCategories && (
              <small style={{ color: '#ff9800' }}>
                No main categories found. Please create categories in the Category Management section first.
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Sub-Category</label>
            <select
              value={this.state.cmbCategory}
              onChange={(e) => this.setState({ cmbCategory: e.target.value })}
              className="form-input"
              disabled={!this.state.cmbMainCategory}
            >
              <option value="">-- Select Sub-Category --</option>
              {subCates}
            </select>
            {!this.state.cmbMainCategory && (
              <small style={{ color: '#999' }}>Select main category first</small>
            )}
          </div>

          <div className="form-group">
            <label>Image</label>
            <input type="file" onChange={this.fileChange} className="form-input" />
          </div>

          <div className="button-group">
            <button
              type="submit"
              className="btn btn-add"
              onClick={(e) => this.btnAddClick(e)}
            >
              <span className="btn-icon">+</span>
              THÊM MỚI
            </button>
            <button
              type="submit"
              className="btn btn-update"
              onClick={(e) => this.btnUpdateClick(e)}
            >
              <span className="btn-icon">✎</span>
              CậP NHậT
            </button>
            <button
              type="submit"
              className="btn btn-delete"
              onClick={(e) => this.btnDeleteClick(e)}
            >
              <span className="btn-icon">✗</span>
              XÓA
            </button>
          </div>
        </form>
      </div>
    );
  }

  componentDidMount() {
    this.apiGetMainCategories();
  }

  componentDidUpdate(prevProps) {
    if (this.props.item !== prevProps.item && this.props.item) {
      try {
        // Handle image source - check if it's base64 or URL
        let imageSrc = this.props.item.image;
        if (imageSrc && !imageSrc.startsWith('data:') && !imageSrc.startsWith('http')) {
          // If it's a base64 string without prefix, add the prefix
          imageSrc = `data:image/jpeg;base64,${imageSrc}`;
        }

        const parentCatID = this.props.item.parentCategory && this.props.item.parentCategory._id 
          ? this.props.item.parentCategory._id 
          : '';
        const catID = this.props.item.category && this.props.item.category._id 
          ? this.props.item.category._id 
          : '';
        
        console.log('Product loaded - parentCatID:', parentCatID, 'catID:', catID);

        this.setState({
          txtID: this.props.item._id || '',
          txtName: this.props.item.name || '',
          txtPrice: this.props.item.price || '',
          cmbMainCategory: parentCatID,
          cmbCategory: catID,
          imgProduct: imageSrc || ''
        }, () => {
          // IMPORTANT: Call this.apiGetSubCategories in the setState callback
          // This ensures the state is updated before we fetch sub-categories
          if (parentCatID) {
            console.log('Loading sub-categories for parentCatID:', parentCatID);
            this.apiGetSubCategories(parentCatID);
          } else {
            // No parent category yet, clear sub-categories
            this.setState({ subCategories: [] });
          }
        });
      } catch (error) {
        console.error('Error in componentDidUpdate:', error);
      }
    }
  }

  // ================= EVENT HANDLERS =================
  handleMainCategoryChange = (mainCatID) => {
    console.log('Main category changed to:', mainCatID);
    
    this.setState({ 
      cmbMainCategory: mainCatID, 
      cmbCategory: '',  // Clear sub-category selection
      subCategories: [] // Clear sub-categories temporarily
    }, () => {
      // Load sub-categories in callback to ensure state is updated first
      if (mainCatID) {
        console.log('Fetching sub-categories for:', mainCatID);
        this.apiGetSubCategories(mainCatID);
      }
    });
  };

  fileChange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      this.setState({ imgProduct: reader.result });
    };

    if (file) reader.readAsDataURL(file);
  };

  btnAddClick(e) {
    e.preventDefault();

    const name = this.state.txtName;
    const price = parseInt(this.state.txtPrice);
    const category = this.state.cmbCategory;
    const parentCategory = this.state.cmbMainCategory;
    const image = this.state.imgProduct.replace(
      /^data:image\/[a-z]+;base64,/,
      ''
    );

    if (name && price && category && parentCategory && image) {
      const prod = { name, price, category, parentCategory, image };
      this.apiPostProduct(prod);
    } else {
      alert('Vui lòng nhập đầy đủ thông tin (tên, giá, danh mục chính, danh mục con và hình ảnh)');
    }
  }

  btnUpdateClick(e) {
    e.preventDefault();

    const id = this.state.txtID;
    const name = this.state.txtName;
    const price = parseInt(this.state.txtPrice);
    const category = this.state.cmbCategory;
    const parentCategory = this.state.cmbMainCategory;
    
    // Handle image - if it's base64, remove the prefix. Otherwise, keep it as is (already stored)
    let image = this.state.imgProduct;
    if (image && image.startsWith('data:')) {
      // It's a new image - remove the data URI prefix
      image = image.replace(/^data:image\/[a-z]+;base64,/, '');
    }
    // If image doesn't start with 'data:', it's already stored - keep it as is

    console.log('=== UPDATE VALIDATION START ===');
    console.log('ID:', id);
    console.log('Name:', name);
    console.log('Price:', price);
    console.log('Category (Sub):', category);
    console.log('Parent Category (Main):', parentCategory);
    console.log('Image length:', image?.length || 0);
    console.log('All fields valid?', !!(id && name && price && category && parentCategory && image));
    console.log('=== UPDATE VALIDATION END ===');

    if (id && name && price && category && parentCategory && image) {
      const prod = { name, price, category, parentCategory, image };
      console.log('🚀 SENDING UPDATE REQUEST:', prod);
      this.apiPutProduct(id, prod);
    } else {
      console.error('❌ UPDATE VALIDATION FAILED');
      alert('Vui lòng nhập đầy đủ thông tin (tên, giá, danh mục chính, danh mục con và hình ảnh)');
    }
  }

  btnDeleteClick(e) {
    e.preventDefault();

    if (window.confirm('Bạn có chắc chắn?')) {
      const id = this.state.txtID;
      if (id) {
        this.apiDeleteProduct(id);
      } else {
        alert('Vui lòng nhập mã sản phẩm');
      }
    }
  }

  // ================= API =================
  apiGetMainCategories() {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    this.setState({ loadingCategories: true, categoryError: '' });

    axios
      .get('/api/admin/categories/main/all', config)
      .then((res) => {
        console.log('Đương danh mục chính:', res.data);
        this.setState({ 
          mainCategories: res.data || [],
          loadingCategories: false
        });
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || error.message || 'Không thể tải danh mục';
        console.error('Lỗi tải danh mục chính:', errorMsg);
        this.setState({ 
          categoryError: errorMsg,
          loadingCategories: false,
          mainCategories: []
        });
      });
  }

  apiGetSubCategories(parentID) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    console.log('Đơng API: Tải danh mục con cho parentID:', parentID);

    axios
      .get(`/api/admin/categories/${parentID}/sub`, config)
      .then((res) => {
        console.log('API: Sub-categories response received:', res.data);
        const subCats = res.data || [];
        console.log('API: Setting state with', subCats.length, 'sub-categories');
        this.setState({ subCategories: subCats });
      })
      .catch((error) => {
        console.error('API: Error fetching sub categories:', error.response?.data || error.message);
        this.setState({ subCategories: [] });
      });
  }

  apiPostProduct(prod) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios.post('/api/admin/products', prod, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('Product added successfully!');
        this.setState({ 
          txtID: '', 
          txtName: '', 
          txtPrice: '', 
          cmbMainCategory: '',
          cmbCategory: '',
          imgProduct: ''
        });
        this.apiGetProducts();
      } else {
        alert('Failed to add product');
      }
    });
  }

  apiPutProduct(id, prod) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    console.log('📤 API PUT /api/admin/products/' + id);
    console.log('📦 Sending payload:', JSON.stringify(prod, null, 2));

    axios
      .put('/api/admin/products/' + id, prod, config)
      .then((res) => {
        console.log('✅ UPDATE SUCCESS');
        console.log('📥 Server response:', res.data);
        
        const result = res.data;
        if (result) {
          console.log('✅ Result is truthy, showing success alert');
          alert('Product updated successfully!');
          // Refresh the product list from server
          this.apiGetProducts();
          // Also update the local state to reflect changes immediately
          this.setState({ itemSelected: null });
        } else {
          console.warn('⚠️ Result is falsy:', result);
          alert('Failed to update product');
        }
      })
      .catch((error) => {
        console.error('❌ UPDATE FAILED');
        console.error('Error response:', error.response?.data);
        console.error('Error message:', error.message);
        alert('Error updating product: ' + (error.response?.data?.message || error.message));
      });
  }

  apiDeleteProduct(id) {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios.delete('/api/admin/products/' + id, config).then((res) => {
      const result = res.data;
      if (result) {
        alert('OK BABY !');
        this.apiGetProducts();
      } else {
        alert('SORRY BABY !');
      }
    });
  }

  apiGetProducts() {
    const config = {
      headers: { 'x-access-token': this.context.token }
    };

    axios
      .get('/api/admin/products?page=' + this.props.curPage, config)
      .then((res) => {
        const result = res.data;
        if (result.products.length !== 0) {
          this.props.updateProducts(result.products, result.noPages);
        } else {
          axios
            .get(
              '/api/admin/products?page=' + (this.props.curPage - 1),
              config
            )
            .then((res) => {
              const result = res.data;
              this.props.updateProducts(result.products, result.noPages);
            });
        }
      });
  }
}

export default ProductDetail;
