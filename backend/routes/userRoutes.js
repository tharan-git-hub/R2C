const express = require('express');
const router = express.Router();
const { updateProfile, getDashboard } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { updateProfileSchema } = require('../validators/schemas');

router.use(authMiddleware);
router.put('/profile', validate(updateProfileSchema), updateProfile);
router.get('/dashboard', getDashboard);

module.exports = router;