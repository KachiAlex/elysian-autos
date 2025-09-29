const mongoose = require('mongoose');

const carRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  
  // Request Details
  make: {
    type: String,
    required: [true, 'Car make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Car model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Car year is required'],
    min: [1990, 'Year must be 1990 or later'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  trim: String,
  bodyType: {
    type: String,
    enum: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van']
  },
  
  // Budget & Preferences
  budget: {
    min: { type: Number, min: 0 },
    max: { type: Number, min: 0 }
  },
  currency: { type: String, default: 'USD' },
  
  // Condition Preferences
  maxMileage: Number,
  condition: {
    type: String,
    enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Any']
  },
  
  // Features & Requirements
  requiredFeatures: [String],
  preferredColors: [String],
  transmission: {
    type: String,
    enum: ['Automatic', 'Manual', 'CVT', 'Any']
  },
  
  // Location Preferences
  preferredLocation: {
    city: String,
    province: String,
    country: String
  },
  
  // Timeline
  urgency: {
    type: String,
    enum: ['Immediate', 'Within 1 month', 'Within 3 months', 'Flexible'],
    default: 'Flexible'
  },
  expectedDeliveryDate: Date,
  
  // Additional Information
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  specialRequirements: String,
  
  // Status & Processing
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'Found Match', 'No Match', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  
  // Admin Response
  adminResponse: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date,
    estimatedCost: Number,
    estimatedDelivery: Date,
    notes: String
  },
  
  // Matched Cars
  matchedCars: [{
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car'
    },
    matchScore: Number,
    notes: String,
    presentedAt: Date,
    userResponse: {
      type: String,
      enum: ['Interested', 'Not Interested', 'Pending']
    }
  }],
  
  // Communication
  communication: [{
    type: {
      type: String,
      enum: ['email', 'phone', 'sms', 'in-app'],
      required: true
    },
    message: String,
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sentAt: { type: Date, default: Date.now },
    isRead: { type: Boolean, default: false }
  }],
  
  // Follow-up
  followUpDate: Date,
  isActive: { type: Boolean, default: true },
  
  // Analytics
  viewCount: { type: Number, default: 0 },
  adminViewCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Indexes
carRequestSchema.index({ user: 1, status: 1 });
carRequestSchema.index({ make: 1, model: 1, year: 1 });
carRequestSchema.index({ status: 1, priority: 1 });
carRequestSchema.index({ createdAt: -1 });

// Virtual for full car specification
carRequestSchema.virtual('carSpecification').get(function() {
  return `${this.year} ${this.make} ${this.model}${this.trim ? ` ${this.trim}` : ''}`;
});

// Method to update status
carRequestSchema.methods.updateStatus = function(newStatus, adminId, message) {
  this.status = newStatus;
  if (adminId && message) {
    this.communication.push({
      type: 'in-app',
      message,
      sentBy: adminId
    });
  }
  return this.save();
};

// Method to add matched car
carRequestSchema.methods.addMatchedCar = function(carId, matchScore, notes) {
  this.matchedCars.push({
    car: carId,
    matchScore,
    notes,
    presentedAt: new Date(),
    userResponse: 'Pending'
  });
  return this.save();
};

module.exports = mongoose.model('CarRequest', carRequestSchema);
