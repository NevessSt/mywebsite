const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId && !this.githubId;
    }
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'developer'],
    default: 'user'
  },
  
  // OAuth IDs
  googleId: {
    type: String,
    sparse: true
  },
  githubId: {
    type: String,
    sparse: true
  },
  
  // GitHub Integration
  githubUsername: {
    type: String,
    sparse: true
  },
  githubAccessToken: {
    type: String,
    select: false // Don't include in queries by default
  },
  
  // Profile Information
  bio: {
    type: String,
    maxlength: 500
  },
  website: {
    type: String
  },
  location: {
    type: String
  },
  
  // App Developer Info
  isDeveloper: {
    type: Boolean,
    default: false
  },
  developerProfile: {
    company: String,
    skills: [String],
    experience: String,
    portfolio: String
  },
  
  // Course Progress
  courseProgress: [{
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    completedLessons: [{
      lessonId: String,
      completedAt: {
        type: Date,
        default: Date.now
      }
    }],
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Purchased Apps
  purchasedApps: [{
    appId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'App'
    },
    purchasedAt: {
      type: Date,
      default: Date.now
    },
    price: Number
  }],
  
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  // Preferences
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      marketing: {
        type: Boolean,
        default: false
      }
    }
  }
}, {
  timestamps: true
});

// Index for better performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ githubId: 1 });
userSchema.index({ githubUsername: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Update course progress method
userSchema.methods.updateCourseProgress = function(courseId, lessonId) {
  const courseProgress = this.courseProgress.find(cp => cp.courseId.toString() === courseId.toString());
  
  if (courseProgress) {
    // Check if lesson is already completed
    const lessonExists = courseProgress.completedLessons.find(cl => cl.lessonId === lessonId);
    if (!lessonExists) {
      courseProgress.completedLessons.push({ lessonId });
      courseProgress.lastAccessedAt = new Date();
    }
  } else {
    // Create new course progress
    this.courseProgress.push({
      courseId,
      completedLessons: [{ lessonId }],
      progress: 0
    });
  }
  
  return this.save();
};

// Get user's course progress
userSchema.methods.getCourseProgress = function(courseId) {
  return this.courseProgress.find(cp => cp.courseId.toString() === courseId.toString());
};

// Check if user has purchased an app
userSchema.methods.hasPurchasedApp = function(appId) {
  return this.purchasedApps.some(pa => pa.appId.toString() === appId.toString());
};

module.exports = mongoose.model('User', userSchema);