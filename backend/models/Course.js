const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    maxlength: 500
  },
  content: {
    type: String,
    required: true
  },
  videoUrl: String,
  duration: {
    type: Number, // in minutes
    default: 0
  },
  order: {
    type: Number,
    required: true
  },
  isPreview: {
    type: Boolean,
    default: false
  },
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['pdf', 'link', 'download', 'code']
    }
  }],
  quiz: {
    questions: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String
    }],
    passingScore: {
      type: Number,
      default: 70
    }
  }
}, {
  timestamps: true
});

const courseSchema = new mongoose.Schema({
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
  
  // Course Details
  category: {
    type: String,
    required: true,
    enum: ['programming', 'design', 'business', 'marketing', 'data-science', 'mobile-development', 'web-development', 'game-development', 'other']
  },
  level: {
    type: String,
    required: true,
    enum: ['beginner', 'intermediate', 'advanced']
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Instructor Information
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course Content
  lessons: [lessonSchema],
  
  // Course Assets
  thumbnail: {
    type: String,
    required: true
  },
  previewVideo: String,
  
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
  
  // Course Metadata
  duration: {
    type: Number, // total duration in minutes
    default: 0
  },
  language: {
    type: String,
    default: 'English'
  },
  requirements: [String],
  whatYouWillLearn: [String],
  
  // Status and Moderation
  status: {
    type: String,
    enum: ['draft', 'pending', 'published', 'suspended'],
    default: 'draft'
  },
  
  // Statistics
  stats: {
    enrollments: {
      type: Number,
      default: 0
    },
    completions: {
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
    }
  }],
  
  // Course Progress Tracking
  enrolledUsers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    completedLessons: [{
      lessonId: mongoose.Schema.Types.ObjectId,
      completedAt: {
        type: Date,
        default: Date.now
      },
      quizScore: Number
    }],
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    completedAt: Date,
    lastAccessedAt: {
      type: Date,
      default: Date.now
    },
    certificate: {
      issued: {
        type: Boolean,
        default: false
      },
      issuedAt: Date,
      certificateId: String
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
courseSchema.index({ instructor: 1 });
courseSchema.index({ category: 1 });
courseSchema.index({ level: 1 });
courseSchema.index({ status: 1 });
courseSchema.index({ isFeatured: 1 });
courseSchema.index({ 'stats.rating.average': -1 });
courseSchema.index({ 'stats.enrollments': -1 });
courseSchema.index({ createdAt: -1 });
courseSchema.index({ slug: 1 });
courseSchema.index({ tags: 1 });

// Generate slug before saving
courseSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  
  // Calculate total duration
  if (this.isModified('lessons')) {
    this.duration = this.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0);
  }
  
  next();
});

// Update rating average when reviews change
courseSchema.methods.updateRating = function() {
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
courseSchema.methods.addReview = function(userId, rating, comment) {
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
      comment
    });
  }
  
  return this.updateRating();
};

// Enroll user in course
courseSchema.methods.enrollUser = function(userId) {
  const existingEnrollment = this.enrolledUsers.find(eu => eu.user.toString() === userId.toString());
  
  if (!existingEnrollment) {
    this.enrolledUsers.push({ user: userId });
    this.stats.enrollments += 1;
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Update user progress
courseSchema.methods.updateUserProgress = function(userId, lessonId, quizScore = null) {
  const enrollment = this.enrolledUsers.find(eu => eu.user.toString() === userId.toString());
  
  if (enrollment) {
    // Check if lesson is already completed
    const completedLesson = enrollment.completedLessons.find(cl => cl.lessonId.toString() === lessonId.toString());
    
    if (!completedLesson) {
      enrollment.completedLessons.push({
        lessonId,
        quizScore
      });
    } else if (quizScore !== null) {
      completedLesson.quizScore = quizScore;
    }
    
    // Calculate progress percentage
    enrollment.progress = Math.round((enrollment.completedLessons.length / this.lessons.length) * 100);
    enrollment.lastAccessedAt = new Date();
    
    // Check if course is completed
    if (enrollment.progress === 100 && !enrollment.completedAt) {
      enrollment.completedAt = new Date();
      this.stats.completions += 1;
      
      // Issue certificate
      enrollment.certificate.issued = true;
      enrollment.certificate.issuedAt = new Date();
      enrollment.certificate.certificateId = `CERT-${this._id}-${userId}-${Date.now()}`;
    }
    
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Get user's progress in course
courseSchema.methods.getUserProgress = function(userId) {
  return this.enrolledUsers.find(eu => eu.user.toString() === userId.toString());
};

// Check if user is enrolled
courseSchema.methods.isUserEnrolled = function(userId) {
  return this.enrolledUsers.some(eu => eu.user.toString() === userId.toString());
};

// Get next lesson for user
courseSchema.methods.getNextLesson = function(userId) {
  const enrollment = this.getUserProgress(userId);
  if (!enrollment) return this.lessons[0];
  
  const completedLessonIds = enrollment.completedLessons.map(cl => cl.lessonId.toString());
  return this.lessons.find(lesson => !completedLessonIds.includes(lesson._id.toString()));
};

module.exports = mongoose.model('Course', courseSchema);