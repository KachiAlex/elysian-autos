const express = require('express');
const { body, validationResult } = require('express-validator');
const CarRequest = require('../models/CarRequest');
const { authenticateToken, requireStaff } = require('../middleware/auth');

const router = express.Router();

// Create car request
router.post('/', authenticateToken, [
  body('make').trim().notEmpty().withMessage('Car make is required'),
  body('model').trim().notEmpty().withMessage('Car model is required'),
  body('year').isInt({ min: 1990, max: new Date().getFullYear() + 1 }).withMessage('Valid year is required'),
  body('budget.min').optional().isFloat({ min: 0 }),
  body('budget.max').optional().isFloat({ min: 0 }),
  body('urgency').optional().isIn(['Immediate', 'Within 1 month', 'Within 3 months', 'Flexible'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const requestData = {
      ...req.body,
      user: req.user._id
    };

    const carRequest = new CarRequest(requestData);
    await carRequest.save();

    res.status(201).json({
      message: 'Car request submitted successfully',
      request: carRequest
    });
  } catch (error) {
    console.error('Create car request error:', error);
    res.status(500).json({
      message: 'Failed to create car request',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get user's car requests
router.get('/my-requests', authenticateToken, async (req, res) => {
  try {
    const requests = await CarRequest.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('matchedCars.car', 'make model year price images');

    res.json({
      message: 'Car requests retrieved successfully',
      requests
    });
  } catch (error) {
    console.error('Get car requests error:', error);
    res.status(500).json({
      message: 'Failed to retrieve car requests',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get all car requests (admin/staff only)
router.get('/all', authenticateToken, requireStaff, async (req, res) => {
  try {
    const { status, priority, page = 1, limit = 20 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const requests = await CarRequest.find(filter)
      .populate('user', 'firstName lastName email phone')
      .populate('matchedCars.car', 'make model year price images')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await CarRequest.countDocuments(filter);

    res.json({
      message: 'All car requests retrieved successfully',
      requests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        total
      }
    });
  } catch (error) {
    console.error('Get all car requests error:', error);
    res.status(500).json({
      message: 'Failed to retrieve car requests',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
