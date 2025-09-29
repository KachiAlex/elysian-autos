const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's saved cars
router.get('/saved-cars', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('savedCars', 'make model year price images availability')
      .select('savedCars');

    res.json({
      message: 'Saved cars retrieved successfully',
      cars: user.savedCars
    });
  } catch (error) {
    console.error('Get saved cars error:', error);
    res.status(500).json({
      message: 'Failed to retrieve saved cars',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
