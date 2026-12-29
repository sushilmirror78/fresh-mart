const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getSettings);
router.put('/', protectAdmin, upload.single('image'), updateSettings);

module.exports = router;
