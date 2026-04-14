const Models = require('./Models');

const CategoryDAO = {
  async selectAll() {
    const categories = await Models.Category.find().exec();
    return categories || [];
  },

  async selectByID(_id) {
    const category = await Models.Category.findById(_id).exec();
    return category;
  },

  async selectMainCategories() {
    const categories = await Models.Category.find({ 
      $or: [
        { parentCategoryId: null },
        { parentCategoryId: { $exists: false } }
      ]
    }).exec();
    return (categories || []).filter(cat => cat && cat.name);
  },

  async selectByParentID(parentID) {
    // Query from categories collection (after migration, all categories are in one collection)
    const mongoose = require('mongoose');
    
    // Convert parentID to ObjectId if it's a string
    let queryID = parentID;
    if (typeof parentID === 'string' && mongoose.Types.ObjectId.isValid(parentID)) {
      queryID = new mongoose.Types.ObjectId(parentID);
    }
    
    const categories = await Models.Category.find({ 
      parentCategoryId: queryID
    }).exec();
    
    // Filter out any null/undefined entries
    return (categories || []).filter(item => item && item.name);
  },

  async insert(category) {
    const mongoose = require('mongoose');
    if (!category._id) {
      category._id = new mongoose.Types.ObjectId();
    }
    const result = await Models.Category.create(category);
    return result;
  },

  async update(category) {
    const newvalues = { 
      name: category.name, 
      parentCategoryId: category.parentCategoryId || null 
    };
    const result = await Models.Category.findByIdAndUpdate(
      category._id,
      newvalues,
      { new: true }
    );
    return result;
  },

  async delete(_id) {
    const result = await Models.Category.findByIdAndDelete(_id);
    return result;
  }
};

module.exports = CategoryDAO;
