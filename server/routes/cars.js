const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Car = require('../models/Car');
const { initializeFirestoreIfEnabled } = require('../utils');
const db = initializeFirestoreIfEnabled();
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all cars with filtering and pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('make').optional().trim(),
  query('model').optional().trim(),
  query('year').optional().isInt({ min: 1990, max: new Date().getFullYear() + 1 }),
  query('bodyType').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('maxMileage').optional().isInt({ min: 0 }),
  query('condition').optional().trim(),
  query('availability').optional().trim(),
  query('sortBy').optional().isIn(['price', 'year', 'mileage', 'createdAt']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('search').optional().trim()
], async (req, res) => {
  try {
    if (process.env.FIRESTORE_ENABLED === 'true' && db) {
      const pageNum = parseInt(req.query.page || '1');
      const limitNum = parseInt(req.query.limit || '12');

      let queryRef = db.collection('cars').where('isActive', '==', true);

      const { make, model, year, bodyType, minPrice, maxPrice, maxMileage, condition, availability = 'Available', sortBy = 'createdAt', sortOrder = 'desc', search } = req.query;

      if (make) queryRef = queryRef.where('make', '==', make);
      if (model) queryRef = queryRef.where('model', '==', model);
      if (year) queryRef = queryRef.where('year', '==', parseInt(year));
      if (bodyType) queryRef = queryRef.where('bodyType', '==', bodyType);
      if (condition) queryRef = queryRef.where('condition', '==', condition);
      if (availability) queryRef = queryRef.where('availability', '==', availability);

      // Firestore supports range queries on a single field per compound query
      if (minPrice || maxPrice) {
        if (minPrice) queryRef = queryRef.where('price', '>=', parseFloat(minPrice));
        if (maxPrice) queryRef = queryRef.where('price', '<=', parseFloat(maxPrice));
      }
      if (maxMileage) {
        queryRef = queryRef.where('mileage', '<=', parseInt(maxMileage));
      }

      if (sortBy) {
        queryRef = queryRef.orderBy(sortBy, sortOrder === 'asc' ? 'asc' : 'desc');
      }

      // Basic pagination using offset; for production, prefer cursor-based
      const snapshot = await queryRef.offset((pageNum - 1) * limitNum).limit(limitNum).get();
      const cars = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      // Total count (requires aggregation or separate stored count; naive approach below)
      const countSnap = await db.collection('cars').where('isActive', '==', true).get();
      const totalCars = countSnap.size;
      const totalPages = Math.ceil(totalCars / limitNum);

      return res.json({
        message: 'Cars retrieved successfully',
        cars,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCars,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      make,
      model,
      year,
      bodyType,
      minPrice,
      maxPrice,
      maxMileage,
      condition,
      availability = 'Available',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (make) filter.make = new RegExp(make, 'i');
    if (model) filter.model = new RegExp(model, 'i');
    if (year) filter.year = parseInt(year);
    if (bodyType) filter.bodyType = bodyType;
    if (condition) filter.condition = condition;
    if (availability) filter.availability = availability;

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Mileage filter
    if (maxMileage) {
      filter.mileage = { $lte: parseInt(maxMileage) };
    }

    // Search filter
    if (search) {
      filter.$or = [
        { make: new RegExp(search, 'i') },
        { model: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const cars = await Car.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-adminNotes -__v');

    const totalCars = await Car.countDocuments(filter);
    const totalPages = Math.ceil(totalCars / parseInt(limit));

    // Increment view count for each car
    if (cars.length > 0) {
      await Car.updateMany(
        { _id: { $in: cars.map(car => car._id) } },
        { $inc: { views: 1 } }
      );
    }

    res.json({
      message: 'Cars retrieved successfully',
      cars,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCars,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get cars error:', error);
    res.status(500).json({
      message: 'Failed to retrieve cars',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get single car by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).select('-adminNotes -__v');

    if (!car) {
      return res.status(404).json({
        message: 'Car not found'
      });
    }

    if (!car.isActive) {
      return res.status(404).json({
        message: 'Car not available'
      });
    }

    // Increment view count
    await car.incrementViews();

    res.json({
      message: 'Car retrieved successfully',
      car
    });
  } catch (error) {
    console.error('Get car error:', error);
    res.status(500).json({
      message: 'Failed to retrieve car',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get featured cars
router.get('/featured/list', async (req, res) => {
  try {
    if (process.env.FIRESTORE_ENABLED === 'true' && db) {
      const snapshot = await db
        .collection('cars')
        .where('isFeatured', '==', true)
        .where('isActive', '==', true)
        .where('availability', '==', 'Available')
        .orderBy('createdAt', 'desc')
        .limit(6)
        .get();
      const cars = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      return res.json({ message: 'Featured cars retrieved successfully', cars });
    }
    const featuredCars = await Car.find({
      isFeatured: true,
      isActive: true,
      availability: 'Available'
    })
    .sort({ createdAt: -1 })
    .limit(6)
    .select('-adminNotes -__v');

    res.json({
      message: 'Featured cars retrieved successfully',
      cars: featuredCars
    });
  } catch (error) {
    console.error('Get featured cars error:', error);
    res.status(500).json({
      message: 'Failed to retrieve featured cars',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get latest arrivals
router.get('/latest/list', async (req, res) => {
  try {
    if (process.env.FIRESTORE_ENABLED === 'true' && db) {
      const snapshot = await db
        .collection('cars')
        .where('isActive', '==', true)
        .where('availability', '==', 'Available')
        .orderBy('listedDate', 'desc')
        .limit(8)
        .get();
    	const cars = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      return res.json({ message: 'Latest cars retrieved successfully', cars });
    }
    const latestCars = await Car.find({
      isActive: true,
      availability: 'Available'
    })
    .sort({ listedDate: -1 })
    .limit(8)
    .select('-adminNotes -__v');

    res.json({
      message: 'Latest cars retrieved successfully',
      cars: latestCars
    });
  } catch (error) {
    console.error('Get latest cars error:', error);
    res.status(500).json({
      message: 'Failed to retrieve latest cars',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get car statistics
router.get('/stats/overview', async (req, res) => {
  try {
    if (process.env.FIRESTORE_ENABLED === 'true' && db) {
      // Minimal placeholder stats for Firestore until explicit aggregations are designed
      const activeSnap = await db.collection('cars').where('isActive', '==', true).get();
      const totalCars = activeSnap.size;
      return res.json({
        message: 'Car statistics retrieved successfully',
        stats: {
          totalCars,
          averagePrice: 0,
          minPrice: 0,
          maxPrice: 0,
          availableCars: 0,
          reservedCars: 0,
        },
        bodyTypeStats: [],
        topMakes: [],
      });
    }
    const stats = await Car.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: null,
          totalCars: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          availableCars: {
            $sum: { $cond: [{ $eq: ['$availability', 'Available'] }, 1, 0] }
          },
          reservedCars: {
            $sum: { $cond: [{ $eq: ['$availability', 'Reserved'] }, 1, 0] }
          }
        }
      }
    ]);

    const bodyTypeStats = await Car.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$bodyType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const makeStats = await Car.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$make', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      message: 'Car statistics retrieved successfully',
      stats: stats[0] || {
        totalCars: 0,
        averagePrice: 0,
        minPrice: 0,
        maxPrice: 0,
        availableCars: 0,
        reservedCars: 0
      },
      bodyTypeStats,
      topMakes: makeStats
    });
  } catch (error) {
    console.error('Get car stats error:', error);
    res.status(500).json({
      message: 'Failed to retrieve car statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get filter options
router.get('/filters/options', async (req, res) => {
  try {
    if (process.env.FIRESTORE_ENABLED === 'true' && db) {
      const [makesSnap, modelsSnap, bodyTypesSnap, conditionsSnap, yearsSnap] = await Promise.all([
        db.collection('cars').where('isActive', '==', true).get(),
        db.collection('cars').where('isActive', '==', true).get(),
        db.collection('cars').where('isActive', '==', true).get(),
        db.collection('cars').where('isActive', '==', true).get(),
        db.collection('cars').where('isActive', '==', true).get(),
      ]);
      const cars = makesSnap.docs.map(d => d.data());
      const uniq = (arr) => Array.from(new Set(arr)).sort();
      const makes = uniq(cars.map(c => c.make).filter(Boolean));
      const models = uniq(cars.map(c => c.model).filter(Boolean));
      const bodyTypes = uniq(cars.map(c => c.bodyType).filter(Boolean));
      const conditions = uniq(cars.map(c => c.condition).filter(Boolean));
      const years = uniq(cars.map(c => c.year).filter(Boolean)).sort((a,b)=>b-a);
      return res.json({
        message: 'Filter options retrieved successfully',
        filters: { makes, models, bodyTypes, conditions, years }
      });
    }
    const makes = await Car.distinct('make', { isActive: true });
    const models = await Car.distinct('model', { isActive: true });
    const bodyTypes = await Car.distinct('bodyType', { isActive: true });
    const conditions = await Car.distinct('condition', { isActive: true });
    const years = await Car.distinct('year', { isActive: true }).sort((a, b) => b - a);

    res.json({
      message: 'Filter options retrieved successfully',
      filters: {
        makes: makes.sort(),
        models: models.sort(),
        bodyTypes: bodyTypes.sort(),
        conditions: conditions.sort(),
        years
      }
    });
  } catch (error) {
    console.error('Get filter options error:', error);
    res.status(500).json({
      message: 'Failed to retrieve filter options',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Save car to favorites (authenticated users only)
router.post('/:id/save', authenticateToken, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({
        message: 'Car not found'
      });
    }

    const user = await User.findById(req.user._id);
    if (user.savedCars.includes(req.params.id)) {
      return res.status(400).json({
        message: 'Car already saved to favorites'
      });
    }

    user.savedCars.push(req.params.id);
    await user.save();

    // Increment favorites count
    await Car.findByIdAndUpdate(req.params.id, { $inc: { favorites: 1 } });

    res.json({
      message: 'Car saved to favorites successfully'
    });
  } catch (error) {
    console.error('Save car error:', error);
    res.status(500).json({
      message: 'Failed to save car',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Remove car from favorites
router.delete('/:id/save', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const carIndex = user.savedCars.indexOf(req.params.id);
    
    if (carIndex === -1) {
      return res.status(400).json({
        message: 'Car not in favorites'
      });
    }

    user.savedCars.splice(carIndex, 1);
    await user.save();

    // Decrement favorites count
    await Car.findByIdAndUpdate(req.params.id, { $inc: { favorites: -1 } });

    res.json({
      message: 'Car removed from favorites successfully'
    });
  } catch (error) {
    console.error('Remove car error:', error);
    res.status(500).json({
      message: 'Failed to remove car',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
