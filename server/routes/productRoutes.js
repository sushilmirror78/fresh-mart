const express = require('express');
const {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/admin', protectAdmin, getAdminProducts);
router.get('/:id', getProductById);
router.post('/', protectAdmin, upload.array('images', 5), createProduct);
router.put('/:id', protectAdmin, validateObjectId('id'), upload.array('images', 5), updateProduct);
router.delete('/:id', protectAdmin, validateObjectId('id'), deleteProduct);

module.exports = router;
