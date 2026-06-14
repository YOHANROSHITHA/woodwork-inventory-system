const express = require('express');
const router = express.Router();
const {
  getAllWood,
  getAllWoodAdmin,
  addWood,
  updateWood,
  deleteWood,
} = require('../controllers/woodController');
const { protect, adminOnly } = require('../middleware/auth');

// Public - get active wood types
router.get('/', getAllWood);

// Admin routes
router.get('/all', protect, adminOnly, getAllWoodAdmin);
router.post('/', protect, adminOnly, addWood);
router.put('/:id', protect, adminOnly, updateWood);
router.delete('/:id', protect, adminOnly, deleteWood);

module.exports = router;
