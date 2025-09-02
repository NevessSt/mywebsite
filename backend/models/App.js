const mongoose = require('mongoose');

const appSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 200
  },
  
  // App Details
  category: {
    type: String,
    required: true,
    enum: ['productivity', 'games', 'education', 'business', 'utilities', 'entertainment', 'social', 'health', 'finance', 'other']
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Pricing
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP']
  },
  
  // Developer Information
  developer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // App Assets
  icon: {
    type: String,
    required: true
  },
  screenshots: [{
    url: String,
    caption: String
  }],
  
  // App Links and Files
  downloadUrl: {
    type: String
  },
  demoUrl: {
    type: String
  },
  sourceCodeUrl: {
    type: String
  },
  
  // GitHub Integration
  githubRepo: {
    owner: String,
    name: String,
    url: String,
    branch: {
      type: String,
      default: 'main'
    }
  },
  
  // External Linking
  externalLinks: [{
    platform: {
      type: String,
      enum: ['google-play', 'app-store', 'microsoft-store', 'steam', 'itch-io', 'github', 'website', 'other']
    },
    url: String,
    isActive: {
      type: Boolean,
      default: true
    },
    requestedAt: {
      type: Date,
      default: Date.now
    },
    approvedAt: Date,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // App Metadata
  version: {
    type: String,
    default: '1.0.0'
  },
  size: {
    type: String // e.g., "25 MB"
  },
  requirements: {
    os: [String], // e.g., ['Windows 10', 'macOS 10.15', 'Ubuntu 18.04']
    memory: String, // e.g., "4 GB RAM"
    storage: String, // e.g., "100 MB"
    other: [String]
  },
  
  // Status and Moderation
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'suspended'],
    default: 'draft'
  },
  moderationNotes: String,
  
  // Statistics
  stats: {
    views: {
      type: Number,
      default: 0
    },
    downloads: {
      type: Number,
      default: 0
    },
    purchases: {
      type: Number,
      default: 0
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
      },
      count: {
        type: Number,
        default: 0
      }
    }
  },
  
  // Reviews and Ratings
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    }
  }],
  
  // Featured and Promotion
  isFeatured: {
    type: Boolean,
    default: false
  },
  featuredUntil: Date,
  
  // SEO
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  metaDescription: String,
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: true
  },
  publishedAt: Date
}, {
  timestamps: true
});

// Indexes for better performance
appSchema.index({ developer: 1 });
appSchema.index({ category: 1 });
appSchema.index({ status: 1 });
appSchema.index({ isFeatured: 1 });
appSchema.index({ 'stats.rating.average': -1 });
appSchema.index({ 'stats.downloads': -1 });
appSchema.index({ createdAt: -1 });
appSchema.index({ slug: 1 });
appSchema.index({ tags: 1 });

// Generate slug before saving
appSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

// Update rating average when reviews change
appSchema.methods.updateRating = function() {
  if (this.reviews.length === 0) {
    this.stats.rating.average = 0;
    this.stats.rating.count = 0;
  } else {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.stats.rating.average = totalRating / this.reviews.length;
    this.stats.rating.count = this.reviews.length;
  }
  return this.save();
};

// Add review method
appSchema.methods.addReview = function(userId, rating, comment, isVerifiedPurchase = false) {
  // Check if user already reviewed
  const existingReview = this.reviews.find(review => review.user.toString() === userId.toString());
  
  if (existingReview) {
    // Update existing review
    existingReview.rating = rating;
    existingReview.comment = comment;
    existingReview.createdAt = new Date();
  } else {
    // Add new review
    this.reviews.push({
      user: userId,
      rating,
      comment,
      isVerifiedPurchase
    });
  }
  
  return this.updateRating();
};

// Increment download count
appSchema.methods.incrementDownloads = function() {
  this.stats.downloads += 1;
  return this.save();
};

// Increment view count
appSchema.methods.incrementViews = function() {
  this.stats.views += 1;
  return this.save();
};

// Check if external link is approved
appSchema.methods.isExternalLinkApproved = function(platform) {
  const link = this.externalLinks.find(link => link.platform === platform);
  return link && link.approvedAt && link.isActive;
};

module.exports = mongoose.model('App', appSchema);