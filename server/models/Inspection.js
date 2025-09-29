const mongoose = require('mongoose');

const inspectionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car is required']
  },
  
  // Inspection Details
  type: {
    type: String,
    enum: ['Physical', 'Virtual', 'Both'],
    required: [true, 'Inspection type is required']
  },
  
  // Scheduling
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required']
  },
  scheduledTime: {
    type: String,
    required: [true, 'Scheduled time is required']
  },
  timezone: {
    type: String,
    default: 'Africa/Lagos'
  },
  
  // Location (for physical inspections)
  location: {
    type: {
      type: String,
      enum: ['Dealership', 'Customer Location', 'Inspection Center'],
      default: 'Dealership'
    },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: { type: String, default: 'Nigeria' }
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  // Virtual Inspection Details
  virtualDetails: {
    platform: {
      type: String,
      enum: ['Zoom', 'Google Meet', 'Microsoft Teams', 'WhatsApp Video', 'Other']
    },
    meetingLink: String,
    meetingId: String,
    password: String
  },
  
  // Inspector Assignment
  inspector: {
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    name: String,
    phone: String,
    email: String,
    qualifications: [String],
    experience: String
  },
  
  // Status & Progress
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled'
  },
  
  // Inspection Results
  results: {
    overallCondition: {
      type: String,
      enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
    },
    mechanicalCondition: {
      type: String,
      enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
    },
    exteriorCondition: {
      type: String,
      enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
    },
    interiorCondition: {
      type: String,
      enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
    },
    
    // Detailed Assessment
    engine: {
      condition: String,
      issues: [String],
      notes: String
    },
    transmission: {
      condition: String,
      issues: [String],
      notes: String
    },
    brakes: {
      condition: String,
      issues: [String],
      notes: String
    },
    suspension: {
      condition: String,
      issues: [String],
      notes: String
    },
    electrical: {
      condition: String,
      issues: [String],
      notes: String
    },
    body: {
      condition: String,
      dents: Number,
      scratches: Number,
      rust: Boolean,
      notes: String
    },
    interior: {
      condition: String,
      wear: String,
      cleanliness: String,
      notes: String
    },
    
    // Documentation
    documents: [{
      type: String,
      name: String,
      url: String,
      uploadedAt: Date
    }],
    
    // Photos
    photos: [{
      category: {
        type: String,
        enum: ['exterior', 'interior', 'engine', 'underbody', 'documentation']
      },
      url: String,
      description: String,
      timestamp: Date
    }],
    
    // Recommendations
    recommendations: [{
      priority: {
        type: String,
        enum: ['Critical', 'High', 'Medium', 'Low']
      },
      description: String,
      estimatedCost: Number,
      urgency: String
    }],
    
    // Final Assessment
    inspectionPassed: Boolean,
    finalNotes: String,
    inspectorSignature: String,
    inspectionDate: Date,
    inspectionDuration: Number // in minutes
  },
  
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
    attachments: [String]
  }],
  
  // Rescheduling
  rescheduleHistory: [{
    reason: String,
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    requestedAt: Date,
    oldDate: Date,
    newDate: Date,
    approved: Boolean,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Payment
  inspectionFee: {
    amount: Number,
    currency: { type: String, default: 'USD' },
    paid: { type: Boolean, default: false },
    paymentMethod: String,
    paymentDate: Date,
    transactionId: String
  },
  
  // Follow-up
  followUpRequired: { type: Boolean, default: false },
  followUpDate: Date,
  followUpNotes: String,
  
  // Cancellation
  cancellationReason: String,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: Date,
  refundAmount: Number,
  refundProcessed: { type: Boolean, default: false }
}, {
  timestamps: true
});

// Indexes
inspectionSchema.index({ user: 1, status: 1 });
inspectionSchema.index({ car: 1 });
inspectionSchema.index({ scheduledDate: 1 });
inspectionSchema.index({ inspector: 1 });
inspectionSchema.index({ status: 1, scheduledDate: 1 });

// Virtual for inspection duration
inspectionSchema.virtual('duration').get(function() {
  if (this.results && this.results.inspectionDuration) {
    return this.results.inspectionDuration;
  }
  return null;
});

// Method to update status
inspectionSchema.methods.updateStatus = function(newStatus, message, userId) {
  this.status = newStatus;
  if (message) {
    this.communication.push({
      type: 'in-app',
      message,
      sentBy: userId
    });
  }
  return this.save();
};

// Method to add inspection result
inspectionSchema.methods.addResult = function(resultData) {
  this.results = { ...this.results, ...resultData };
  this.status = 'Completed';
  return this.save();
};

// Method to reschedule
inspectionSchema.methods.reschedule = function(newDate, newTime, reason, userId) {
  this.rescheduleHistory.push({
    reason,
    requestedBy: userId,
    requestedAt: new Date(),
    oldDate: this.scheduledDate,
    newDate,
    approved: false
  });
  this.scheduledDate = newDate;
  this.scheduledTime = newTime;
  this.status = 'Scheduled';
  return this.save();
};

module.exports = mongoose.model('Inspection', inspectionSchema);
