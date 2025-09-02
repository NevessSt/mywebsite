const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Overall course progress
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Enrollment details
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['enrolled', 'in_progress', 'completed', 'paused', 'dropped'],
    default: 'enrolled'
  },
  
  // Lesson progress tracking
  lessonProgress: [{
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    lessonTitle: {
      type: String,
      required: true
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    },
    timeSpent: {
      type: Number, // in minutes
      default: 0
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now
    },
    // For video lessons
    videoProgress: {
      currentTime: {
        type: Number, // in seconds
        default: 0
      },
      duration: {
        type: Number, // in seconds
        default: 0
      },
      watchPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
      }
    },
    // For quiz/assignment lessons
    quizResults: {
      score: {
        type: Number,
        min: 0,
        max: 100
      },
      attempts: {
        type: Number,
        default: 0
      },
      passed: {
        type: Boolean,
        default: false
      },
      lastAttemptAt: {
        type: Date
      }
    },
    // Notes and bookmarks
    notes: [{
      content: String,
      timestamp: {
        type: Number, // video timestamp in seconds
        default: 0
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],
    bookmarked: {
      type: Boolean,
      default: false
    }
  }],
  
  // Overall course statistics
  totalTimeSpent: {
    type: Number, // in minutes
    default: 0
  },
  
  // Certificates and achievements
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateIssuedAt: {
    type: Date
  },
  certificateId: {
    type: String
  },
  
  // Learning streak
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivityDate: {
    type: Date,
    default: Date.now
  },
  
  // Course rating and feedback
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: 1000
  },
  reviewedAt: {
    type: Date
  },
  
  // Additional metadata
  metadata: {
    deviceInfo: {
      type: String
    },
    browserInfo: {
      type: String
    },
    lastIpAddress: {
      type: String
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
progressSchema.index({ user: 1, course: 1 }, { unique: true });
progressSchema.index({ user: 1, status: 1 });
progressSchema.index({ course: 1, status: 1 });
progressSchema.index({ completedAt: 1 });
progressSchema.index({ lastActivityDate: 1 });

// Virtual for completed lessons count
progressSchema.virtual('completedLessonsCount').get(function() {
  return this.lessonProgress.filter(lesson => lesson.completed).length;
});

// Virtual for total lessons count
progressSchema.virtual('totalLessonsCount').get(function() {
  return this.lessonProgress.length;
});

// Virtual for average quiz score
progressSchema.virtual('averageQuizScore').get(function() {
  const quizLessons = this.lessonProgress.filter(lesson => 
    lesson.quizResults && lesson.quizResults.score !== undefined
  );
  
  if (quizLessons.length === 0) return null;
  
  const totalScore = quizLessons.reduce((sum, lesson) => 
    sum + lesson.quizResults.score, 0
  );
  
  return Math.round(totalScore / quizLessons.length);
});

// Method to update lesson progress
progressSchema.methods.updateLessonProgress = function(lessonId, progressData) {
  const lessonIndex = this.lessonProgress.findIndex(
    lesson => lesson.lessonId.toString() === lessonId.toString()
  );
  
  if (lessonIndex === -1) {
    // Add new lesson progress
    this.lessonProgress.push({
      lessonId,
      ...progressData,
      lastAccessedAt: new Date()
    });
  } else {
    // Update existing lesson progress
    Object.assign(this.lessonProgress[lessonIndex], {
      ...progressData,
      lastAccessedAt: new Date()
    });
  }
  
  // Update overall progress
  this.updateOverallProgress();
  this.updateActivityStreak();
};

// Method to calculate and update overall progress
progressSchema.methods.updateOverallProgress = function() {
  const totalLessons = this.lessonProgress.length;
  const completedLessons = this.lessonProgress.filter(lesson => lesson.completed).length;
  
  if (totalLessons > 0) {
    this.completionPercentage = Math.round((completedLessons / totalLessons) * 100);
    
    // Update status based on progress
    if (this.completionPercentage === 0 && this.status === 'enrolled') {
      // Keep as enrolled if no progress
    } else if (this.completionPercentage > 0 && this.completionPercentage < 100) {
      this.status = 'in_progress';
      if (!this.startedAt) {
        this.startedAt = new Date();
      }
    } else if (this.completionPercentage === 100) {
      this.status = 'completed';
      if (!this.completedAt) {
        this.completedAt = new Date();
      }
    }
  }
  
  // Update total time spent
  this.totalTimeSpent = this.lessonProgress.reduce(
    (total, lesson) => total + (lesson.timeSpent || 0), 0
  );
};

// Method to update learning streak
progressSchema.methods.updateActivityStreak = function() {
  const today = new Date();
  const lastActivity = new Date(this.lastActivityDate);
  
  // Check if last activity was yesterday
  const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
  
  if (daysDiff === 0) {
    // Same day, no change to streak
    return;
  } else if (daysDiff === 1) {
    // Consecutive day, increment streak
    this.currentStreak += 1;
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
  } else {
    // Streak broken, reset to 1
    this.currentStreak = 1;
  }
  
  this.lastActivityDate = today;
};

// Method to mark lesson as completed
progressSchema.methods.completeLesson = function(lessonId, lessonTitle) {
  this.updateLessonProgress(lessonId, {
    lessonTitle,
    completed: true,
    completedAt: new Date()
  });
};

// Method to update video progress
progressSchema.methods.updateVideoProgress = function(lessonId, currentTime, duration) {
  const watchPercentage = duration > 0 ? Math.round((currentTime / duration) * 100) : 0;
  
  this.updateLessonProgress(lessonId, {
    videoProgress: {
      currentTime,
      duration,
      watchPercentage
    },
    // Auto-complete if watched 90% or more
    completed: watchPercentage >= 90 ? true : undefined,
    completedAt: watchPercentage >= 90 ? new Date() : undefined
  });
};

// Method to submit quiz results
progressSchema.methods.submitQuizResults = function(lessonId, score, passed) {
  const lessonIndex = this.lessonProgress.findIndex(
    lesson => lesson.lessonId.toString() === lessonId.toString()
  );
  
  if (lessonIndex !== -1) {
    const lesson = this.lessonProgress[lessonIndex];
    lesson.quizResults = lesson.quizResults || {};
    lesson.quizResults.score = score;
    lesson.quizResults.passed = passed;
    lesson.quizResults.attempts = (lesson.quizResults.attempts || 0) + 1;
    lesson.quizResults.lastAttemptAt = new Date();
    
    // Mark as completed if passed
    if (passed) {
      lesson.completed = true;
      lesson.completedAt = new Date();
    }
    
    lesson.lastAccessedAt = new Date();
  }
  
  this.updateOverallProgress();
  this.updateActivityStreak();
};

module.exports = mongoose.model('Progress', progressSchema);