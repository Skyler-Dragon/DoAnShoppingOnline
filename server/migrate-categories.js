// Migration script: Merge sub-categories into categories collection
const mongoose = require('mongoose');
const Models = require('./models/Models');
const MongooseUtil = require('./utils/MongooseUtil');

async function migrateCategoriesDB() {
  try {
    console.log('Starting category migration...');

    // Wait for MongoDB to connect
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Get all sub-categories
    const subCategories = await Models.SubCategory.find().exec();
    console.log('Found sub-categories:', subCategories.length);

    // Insert all sub-categories into categories collection
    let successCount = 0;
    for (const subCat of subCategories) {
      try {
        const categoryDoc = {
          _id: subCat._id,
          name: subCat.name,
          parentCategoryId: subCat.parentCategoryId
        };
        
        // Check if already exists
        const existing = await Models.Category.findById(subCat._id).exec();
        if (!existing) {
          await Models.Category.create(categoryDoc);
          successCount++;
          console.log(`✓ Migrated: ${subCat.name}`);
        } else {
          console.log(`⚠ Already exists: ${subCat.name}`);
        }
      } catch (error) {
        console.error(`✗ Failed to migrate ${subCat.name}:`, error.message);
      }
    }

    console.log(`\n✓ Migration complete! ${successCount} sub-categories migrated to categories collection`);
    console.log('You can now delete the sub-categories collection if desired.');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

migrateCategoriesDB();
