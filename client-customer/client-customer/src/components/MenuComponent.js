import axios from 'axios';
import React,{Component} from 'react';
import {Link} from 'react-router-dom';
import withRouter from '../utils/withRouter';
import '../styles/MenuComponent.css';

class Menu extends Component{
  constructor(props){
    super(props);
    this.state={
      mainCategories:[],
      subCategories:{},
      txtKeyword:'',
      openDropdown:null
    };
  }

  render(){
    const cates=this.state.mainCategories.map((item)=>{
      const hasSubCategories = this.state.subCategories[item._id] && this.state.subCategories[item._id].length > 0;
      const isOpen = this.state.openDropdown === item._id;
      
      return(
        <li 
          key={item._id} 
          className={`menu menu-item ${hasSubCategories ? 'has-dropdown' : ''}`}
        >
          <div className="menu-link">
            <Link to={'/product/category/'+item._id}>{item.name}</Link>
            {hasSubCategories && (
              <span 
                className={`dropdown-arrow ${isOpen ? 'open' : ''}`}
                onClick={(e) => this.toggleDropdown(e, item._id)}
              >
                ▼
              </span>
            )}
          </div>
          
          {hasSubCategories && isOpen && (
            <ul className="dropdown-menu">
              {this.state.subCategories[item._id].map((subItem) => (
                <li key={subItem._id} className="menu submenu-item">
                  <Link to={'/product/category/'+subItem._id}>{subItem.name}</Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      );
    });

    return(
      <div className="border-bottom">

        <div className="float-left">
          <button className="toggle-inform" onClick={() => this.props.onToggleInform()} title="Toggle Info Bar">☰</button>
          <ul className="menu">
            <li className="menu"><Link to="/">Home</Link></li>
            {cates}
          </ul>
        </div>

        <div className="float-right">
          <form className="search">
            <input
              type="search"
              placeholder="Enter keyword"
              className="keyword"
              value={this.state.txtKeyword}
              onChange={(e)=>{this.setState({txtKeyword:e.target.value})}}
            />
            <input
              type="submit"
              value="SEARCH"
              onClick={(e)=>this.btnSearchClick(e)}
            />
          </form>
        </div>

        <div className="float-clear"/>
      </div>
    );
  }

  componentDidMount(){
    this.apiGetMainCategories();
  }

  // event-handlers
  btnSearchClick(e){
    e.preventDefault();
    this.props.navigate('/product/search/'+this.state.txtKeyword);
  }

  toggleDropdown(e, categoryId){
    e.preventDefault();
    this.setState({ openDropdown: this.state.openDropdown === categoryId ? null : categoryId });
  }

  // apis
  apiGetMainCategories(){
    axios.get('http://localhost:3000/api/customer/categories/main/all').then((res)=>{
      const mainCats = res.data || [];
      this.setState({mainCategories: mainCats});
      
      // Load sub-categories for each main category
      mainCats.forEach(cat => {
        this.apiGetSubCategories(cat._id);
      });
    }).catch((error) => {
      console.error('Error fetching main categories:', error);
      this.setState({mainCategories: []});
    });
  }

  apiGetSubCategories(parentID){
    axios.get(`http://localhost:3000/api/customer/categories/${parentID}/sub`).then((res)=>{
      const subCats = res.data || [];
      this.setState(prevState => ({
        subCategories: {
          ...prevState.subCategories,
          [parentID]: subCats
        }
      }));
    }).catch((error) => {
      console.error('Error fetching sub-categories:', error);
    });
  }
}

export default withRouter(Menu);