const express = require('express');
const { getInventoryOverview, adjustStock } = require('../controllers/inventoryController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protectAdmin);
router.get('/', getInventoryOverview);
router.patch('/:productId', validateObjectId('productId'), adjustStock);

module.exports = router;
