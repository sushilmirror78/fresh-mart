const express = require('express');
const { getCustomers, getCustomerById } = require('../controllers/customerController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protectAdmin);
router.get('/', getCustomers);
router.get('/:id', validateObjectId('id'), getCustomerById);

module.exports = router;
