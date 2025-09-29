const express = require('express');
const { body, validationResult } = require('express-validator');
const Inspection = require('../models/Inspection');
const { authenticateToken, requireStaff } = require('../middleware/auth');

const router = express.Router();

// Schedule inspection
router.post('/schedule', authenticateToken, [
  body('carId').isMongoId().withMessage('Valid car ID is required'),
  body('type').isIn(['Physical', 'Virtual', 'Both']).withMessage('Valid inspection type is required'),
  body('scheduledDate').isISO8601().withMessage('Valid scheduled date is required'),
  body('scheduledTime').notEmpty().withMessage('Scheduled time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const inspectionData = {
      ...req.body,
      user: req.user._id
    };

    const inspection = new Inspection(inspectionData);
    await inspection.save();

    res.status(201).json({
      message: 'Inspection scheduled successfully',
      inspection
    });
  } catch (error) {
    console.error('Schedule inspection error:', error);
    res.status(500).json({
      message: 'Failed to schedule inspection',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get user's inspections
router.get('/my-inspections', authenticateToken, async (req, res) => {
  try {
    const inspections = await Inspection.find({ user: req.user._id })
      .populate('car', 'make model year price images')
      .sort({ scheduledDate: -1 });

    res.json({
      message: 'Inspections retrieved successfully',
      inspections
    });
  } catch (error) {
    console.error('Get inspections error:', error);
    res.status(500).json({
      message: 'Failed to retrieve inspections',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
