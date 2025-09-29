const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  // Basic Information
  make: {
    type: String,
    required: [true, 'Car make is required'],
    trim: true,
    index: true
  },
  model: {
    type: String,
    required: [true, 'Car model is required'],
    trim: true,
    index: true
  },
  year: {
    type: Number,
    required: [true, 'Car year is required'],
    min: [1990, 'Year must be 1990 or later'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  trim: {
    type: String,
    trim: true
  },
  
  // Physical Details
  bodyType: {
    type: String,
    required: [true, 'Body type is required'],
    enum: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van']
  },
  color: {
    type: String,
    required: [true, 'Color is required'],
    trim: true
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required'],
    min: [0, 'Mileage cannot be negative']
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
  },
  
  // Engine & Performance
  engine: {
    size: String, // e.g., "2.0L"
    type: String, // e.g., "V6", "I4"
    fuelType: {
      type: String,
      enum: ['Gasoline', 'Diesel', 'Hybrid', 'Electric']
    },
    horsepower: Number,
    torque: Number
  },
  transmission: {
    type: String,
    required: [true, 'Transmission type is required'],
    enum: ['Automatic', 'Manual', 'CVT', 'Semi-Automatic']
  },
  driveType: {
    type: String,
    enum: ['FWD', 'RWD', 'AWD', '4WD']
  },
  
  // Features & Options
  features: [{
    category: String, // e.g., "Safety", "Comfort", "Technology"
    name: String,
    description: String
  }],
  
  // Pricing & Availability
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD'
  },
  availability: {
    type: String,
    enum: ['Available', 'Reserved', 'Sold', 'Pending'],
    default: 'Available'
  },
  
  // Images & Media
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: { type: Boolean, default: false },
    category: {
      type: String,
      enum: ['exterior', 'interior', 'engine', 'documentation']
    }
  }],
  
  // Location & Import Details
  location: {
    city: String,
    province: String,
    country: { type: String, default: 'Canada' }
  },
  importDetails: {
    importDate: Date,
    customsCleared: { type: Boolean, default: false },
    inspectionPassed: { type: Boolean, default: false },
    documentationComplete: { type: Boolean, default: false }
  },
  
  // VIN & Documentation
  vin: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true,
    match: [/^[A-HJ-NPR-Z0-9]{17}$/, 'Invalid VIN format']
  },
  registrationNumber: String,
  
  // History & Reports
  accidentHistory: {
    hasAccidents: { type: Boolean, default: false },
    accidentCount: { type: Number, default: 0 },
    accidentDetails: [{
      date: Date,
      description: String,
      severity: String
    }]
  },
  serviceHistory: [{
    date: Date,
    serviceType: String,
    description: String,
    mileage: Number,
    cost: Number
  }],
  
  // SEO & Search
  tags: [String],
  description: {
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  
  // Analytics
  views: { type: Number, default: 0 },
  inquiries: { type: Number, default: 0 },
  favorites: { type: Number, default: 0 },
  
  // Admin Fields
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  adminNotes: String,
  
  // Timestamps
  listedDate: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Indexes for better search performance
carSchema.index({ make: 1, model: 1, year: -1 });
carSchema.index({ price: 1 });
carSchema.index({ availability: 1 });
carSchema.index({ bodyType: 1 });
carSchema.index({ location: 1 });
carSchema.index({ tags: 1 });
carSchema.index({ isFeatured: 1, availability: 1 });

// Virtual for full car name
carSchema.virtual('fullName').get(function() {
  return `${this.year} ${this.make} ${this.model}${this.trim ? ` ${this.trim}` : ''}`;
});

// Virtual for primary image
carSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images[0] ? this.images[0].url : null);
});

// Method to check if car is available
carSchema.methods.isAvailable = function() {
  return this.availability === 'Available' && this.isActive;
};

// Method to increment views
carSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Car', carSchema);
