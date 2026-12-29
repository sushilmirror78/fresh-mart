const express = require('express');
const {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.get('/admin', protectAdmin, getAdminCategories);
router.post('/', protectAdmin, upload.single('image'), createCategory);
router.put('/:id', protectAdmin, validateObjectId('id'), upload.single('image'), updateCategory);
router.delete('/:id', protectAdmin, validateObjectId('id'), deleteCategory);

module.exports = router;
