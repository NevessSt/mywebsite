const mongoose = require('mongoose');

const appPermissionSchema = new mongoose.Schema({
  // User who is requesting/has permission
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // App being requested
  app: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'App',
    required: true
  },
  
  // Permission status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'revoked'],
    default: 'pending'
  },
  
  // Type of permission
  permissionType: {
    type: String,
    enum: ['view', 'download', 'purchase', 'license'],
    required: true
  },
  
  // Request details
  requestReason: {
    type: String,
    required: true,
    maxlength: 1000
  },
  
  // Company/Organization details (optional)
  companyName: {
    type: String,
    maxlength: 200
  },
  
  companyWebsite: {
    type: String,
    maxlength: 500
  },
  
  // Intended use case
  useCase: {
    type: String,
    enum: ['personal', 'commercial', 'educational', 'research', 'non-profit'],
    required: true
  },
  
  // License terms (if applicable)
  licenseTerms: {
    duration: {
      type: Number, // in days
      default: null
    },
    
    maxUsers: {
      type: Number,
      default: 1
    },
    
    commercialUse: {
      type: Boolean,
      default: false
    },
    
    redistributionAllowed: {
      type: Boolean,
      default: false
    },
    
    modificationAllowed: {
      type: Boolean,
      default: false
    }
  },
  
  // Payment information (if applicable)
  payment: {
    amount: {
      type: Number,
      default: 0
    },
    
    currency: {
      type: String,
      default: 'USD'
    },
    
    paymentMethod: {
      type: String,
      enum: ['free', 'stripe', 'paypal', 'bank_transfer', 'other']
    },
    
    transactionId: {
      type: String
    },
    
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    
    paidAt: {
      type: Date
    }
  },
  
  // Admin review
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  reviewedAt: {
    type: Date
  },
  
  reviewNotes: {
    type: String,
    maxlength: 1000
  },
  
  // Access details
  accessGrantedAt: {
    type: Date
  },
  
  accessExpiresAt: {
    type: Date
  },
  
  // Download/access tracking
  accessCount: {
    type: Number,
    default: 0
  },
  
  lastAccessedAt: {
    type: Date
  },
  
  // Download links (temporary, secure)
  downloadLinks: [{
    url: {
      type: String
    },
    
    expiresAt: {
      type: Date
    },
    
    downloadCount: {
      type: Number,
      default: 0
    },
    
    maxDownloads: {
      type: Number,
      default: 3
    }
  }],
  
  // Communication history
  messages: [{
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    
    message: {
      type: String,
      required: true,
      maxlength: 2000
    },
    
    timestamp: {
      type: Date,
      default: Date.now
    },
    
    isAdminMessage: {
      type: Boolean,
      default: false
    }
  }],
  
  // Metadata
  ipAddress: {
    type: String
  },
  
  userAgent: {
    type: String
  },
  
  referrer: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
appPermissionSchema.index({ user: 1, app: 1 });
appPermissionSchema.index({ status: 1 });
appPermissionSchema.index({ permissionType: 1 });
appPermissionSchema.index({ createdAt: -1 });
appPermissionSchema.index({ 'payment.paymentStatus': 1 });

// Virtual for checking if permission is active
appPermissionSchema.virtual('isActive').get(function() {
  if (this.status !== 'approved') return false;
  if (this.accessExpiresAt && this.accessExpiresAt < new Date()) return false;
  return true;
});

// Virtual for checking if payment is required
appPermissionSchema.virtual('requiresPayment').get(function() {
  return this.payment && this.payment.amount > 0;
});

// Virtual for time remaining
appPermissionSchema.virtual('timeRemaining').get(function() {
  if (!this.accessExpiresAt) return null;
  const now = new Date();
  const remaining = this.accessExpiresAt - now;
  return remaining > 0 ? remaining : 0;
});

// Methods
appPermissionSchema.methods.approve = function(adminId, notes = '') {
  this.status = 'approved';
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  this.reviewNotes = notes;
  this.accessGrantedAt = new Date();
  
  // Set expiration if license has duration
  if (this.licenseTerms.duration) {
    this.accessExpiresAt = new Date(Date.now() + this.licenseTerms.duration * 24 * 60 * 60 * 1000);
  }
  
  return this.save();
};

appPermissionSchema.methods.reject = function(adminId, notes = '') {
  this.status = 'rejected';
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  this.reviewNotes = notes;
  
  return this.save();
};

appPermissionSchema.methods.revoke = function(adminId, notes = '') {
  this.status = 'revoked';
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  this.reviewNotes = notes;
  
  return this.save();
};

appPermissionSchema.methods.recordAccess = function() {
  this.accessCount += 1;
  this.lastAccessedAt = new Date();
  
  return this.save();
};

appPermissionSchema.methods.addMessage = function(fromUserId, message, isAdmin = false) {
  this.messages.push({
    from: fromUserId,
    message,
    isAdminMessage: isAdmin
  });
  
  return this.save();
};

appPermissionSchema.methods.generateDownloadLink = function(baseUrl, maxDownloads = 3, expirationHours = 24) {
  const crypto = require('crypto');
  const token = crypto.randomBytes(32).toString('hex');
  const url = `${baseUrl}/api/permissions/download/${this._id}/${token}`;
  
  this.downloadLinks.push({
    url,
    expiresAt: new Date(Date.now() + expirationHours * 60 * 60 * 1000),
    maxDownloads
  });
  
  return this.save().then(() => url);
};

// Static methods
appPermissionSchema.statics.findActivePermissions = function(userId, appId = null) {
  const query = {
    user: userId,
    status: 'approved',
    $or: [
      { accessExpiresAt: { $exists: false } },
      { accessExpiresAt: { $gt: new Date() } }
    ]
  };
  
  if (appId) {
    query.app = appId;
  }
  
  return this.find(query).populate('app', 'title description thumbnail');
};

appPermissionSchema.statics.getPendingRequests = function(limit = 50) {
  return this.find({ status: 'pending' })
    .populate('user', 'name email avatar')
    .populate('app', 'title description thumbnail price')
    .sort({ createdAt: -1 })
    .limit(limit);
};

appPermissionSchema.statics.getRevenueStats = function(startDate, endDate) {
  const matchStage = {
    'payment.paymentStatus': 'completed',
    'payment.paidAt': {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$payment.amount' },
        totalSales: { $sum: 1 },
        averageOrderValue: { $avg: '$payment.amount' }
      }
    }
  ]);
};

// Pre-save middleware
appPermissionSchema.pre('save', function(next) {
  // Clean up expired download links
  if (this.downloadLinks && this.downloadLinks.length > 0) {
    this.downloadLinks = this.downloadLinks.filter(link => 
      link.expiresAt > new Date() && link.downloadCount < link.maxDownloads
    );
  }
  
  next();
});

module.exports = mongoose.model('AppPermission', appPermissionSchema);