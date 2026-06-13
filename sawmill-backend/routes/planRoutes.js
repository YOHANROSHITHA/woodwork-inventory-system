const express = require('express');
const router = express.Router();
const { uploadPlan } = require('../controllers/planController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// POST /api/plan/upload - requires auth, accepts multipart file
router.post('/upload', protect, upload.single('planFile'), uploadPlan);

module.exports = router;
