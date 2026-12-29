const { getOrCreateSettings } = require('../services/orderService');
const { persistUploadedFile } = require('../middleware/uploadMiddleware');
const { sendSuccess } = require('../utils/responseHandler');

// GET /api/settings (Public)
const getSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    return sendSuccess(res, settings, 'Store settings fetched.');
  } catch (err) {
    next(err);
  }
};

// PUT /api/settings (Admin only)
const updateSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    const scalarFields = [
      'storeName',
      'brandName',
      'tagline',
      'announcementText',
      'logo',
      'phone',
      'whatsappNumber',
      'email',
      'address',
      'city',
      'state',
      'pinCode',
      'openingHours',
      'upiId',
      'upiNote',
    ];

    for (const field of scalarFields) {
      if (req.body[field] !== undefined) {
        settings[field] = String(req.body[field]).trim();
      }
    }

    const numericFields = ['deliveryCharge', 'minOrderValue', 'freeDeliveryThreshold'];
    for (const field of numericFields) {
      if (req.body[field] !== undefined) {
        const val = Number(req.body[field]);
        if (!Number.isNaN(val) && val >= 0) {
          settings[field] = val;
        }
      }
    }

    if (req.body.upiEnabled !== undefined) {
      settings.upiEnabled =
        req.body.upiEnabled === true || req.body.upiEnabled === 'true';
    }

    if (req.body.heroBanner && typeof req.body.heroBanner === 'object') {
      settings.heroBanner = {
        ...settings.heroBanner?.toObject?.(),
        ...req.body.heroBanner,
      };
    }

    if (req.body.socialLinks && typeof req.body.socialLinks === 'object') {
      settings.socialLinks = {
        ...settings.socialLinks?.toObject?.(),
        ...req.body.socialLinks,
      };
    }

    if (req.file) {
      const uploaded = await persistUploadedFile(req.file, 'fresh-mart/store');
      if (req.body.uploadTarget === 'banner') {
        settings.heroBanner = {
          ...(settings.heroBanner?.toObject?.() || {}),
          image: uploaded.url,
        };
      } else {
        settings.logo = uploaded.url;
      }
    }

    await settings.save();
    return sendSuccess(res, settings, 'Store settings saved successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getSettings, updateSettings };
