const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const User = require('../models/User');

const router = express.Router();

// Middleware to authenticate JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = await User.findById(decoded.userId).select('-password -verificationToken -resetPasswordToken');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    
    console.error('Authentication error:', error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
  next();
};

// Validation middleware for course creation/update
const validateCourse = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body('shortDescription')
    .trim()
    .isLength({ min: 20, max: 300 })
    .withMessage('Short description must be between 20 and 300 characters'),
  body('category')
    .isIn(['programming', 'design', 'business', 'marketing', 'data-science', 'mobile-development', 'web-development', 'game-development', 'other'])
    .withMessage('Invalid category'),
  body('level')
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Level must be beginner, intermediate, or advanced'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('estimatedDuration')
    .isInt({ min: 1 })
    .withMessage('Estimated duration must be at least 1 hour')
];

// Validation middleware for lesson creation/update
const validateLesson = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Lesson title must be between 3 and 100 characters'),
  body('content')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Lesson content is required (minimum 10 characters)'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
  body('order')
    .isInt({ min: 1 })
    .withMessage('Order must be a positive integer')
];

// @route   GET /api/courses
// @desc    Get all published courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const category = req.query.category;
    const level = req.query.level;
    const search = req.query.search;
    const sort = req.query.sort || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    
    // Build query
    const query = { status: 'published', isPublic: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (level && level !== 'all') {
      query.level = level;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Build sort object
    const sortObj = {};
    if (sort === 'rating') {
      sortObj['stats.rating.average'] = order;
    } else if (sort === 'enrollments') {
      sortObj['stats.enrollments'] = order;
    } else if (sort === 'price') {
      sortObj.price = order;
    } else {
      sortObj.createdAt = order;
    }
    
    const courses = await Course.find(query)
      .populate('instructor', 'name avatar bio')
      .select('-lessons -reviews -enrolledUsers') // Exclude detailed data for performance
      .sort(sortObj)
      .skip(skip)
      .limit(limit);
    
    const total = await Course.countDocuments(query);
    
    res.json({
      courses,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/featured
// @desc    Get featured courses
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const courses = await Course.find({
      status: 'published',
      isPublic: true,
      isFeatured: true,
      $or: [
        { featuredUntil: { $exists: false } },
        { featuredUntil: { $gte: new Date() } }
      ]
    })
    .populate('instructor', 'name avatar bio')
    .select('-lessons -reviews -enrolledUsers')
    .sort({ 'stats.rating.average': -1 })
    .limit(6);
    
    res.json({ courses });
  } catch (error) {
    console.error('Get featured courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/categories
// @desc    Get course categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Course.aggregate([
      { $match: { status: 'published', isPublic: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/:id
// @desc    Get course by ID
// @access  Public/Private (full content for enrolled users)
router.get('/:id', async (req, res) => {
  try {
    let course;
    let isEnrolled = false;
    let userProgress = null;
    
    // Check if user is authenticated
    const token = req.header('Authorization')?.replace('Bearer ', '');
    let user = null;
    
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        user = await User.findById(decoded.userId);
      } catch (error) {
        // Token invalid, continue as guest
      }
    }
    
    if (user) {
      // Check if user is enrolled
      course = await Course.findById(req.params.id)
        .populate('instructor', 'name avatar bio website')
        .populate('reviews.user', 'name avatar');
      
      if (course) {
        isEnrolled = course.isUserEnrolled(user._id);
        if (isEnrolled) {
          userProgress = course.getUserProgress(user._id);
        }
      }
    } else {
      // Guest user - only show basic info and first lesson preview
      course = await Course.findById(req.params.id)
        .populate('instructor', 'name avatar bio website')
        .populate('reviews.user', 'name avatar')
        .select('-enrolledUsers');
    }
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course is accessible
    if (course.status !== 'published' || !course.isPublic) {
      if (!user || (user._id.toString() !== course.instructor._id.toString() && user.role !== 'admin')) {
        return res.status(403).json({ message: 'Course not available' });
      }
    }
    
    // Filter lessons based on enrollment status
    if (!isEnrolled && user?._id.toString() !== course.instructor._id.toString() && user?.role !== 'admin') {
      // Show only first lesson preview for non-enrolled users
      course.lessons = course.lessons.slice(0, 1).map(lesson => ({
        ...lesson.toObject(),
        content: lesson.content.substring(0, 200) + '...',
        videoUrl: undefined,
        resources: [],
        quiz: undefined
      }));
    }
    
    res.json({ 
      course,
      isEnrolled,
      userProgress
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses
// @desc    Create new course
// @access  Private (Admin)
router.post('/', authenticateToken, requireAdmin, validateCourse, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      shortDescription,
      category,
      level,
      tags,
      price,
      currency,
      thumbnail,
      previewVideo,
      estimatedDuration,
      language,
      requirements,
      learningOutcomes
    } = req.body;

    const course = new Course({
      title,
      description,
      shortDescription,
      category,
      level,
      tags: tags || [],
      price,
      currency: currency || 'USD',
      instructor: req.user._id,
      thumbnail,
      previewVideo,
      estimatedDuration,
      language: language || 'English',
      requirements: requirements || [],
      learningOutcomes: learningOutcomes || []
    });

    await course.save();
    
    // Populate instructor info
    await course.populate('instructor', 'name avatar bio');

    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/courses/:id
// @desc    Update course
// @access  Private (Admin)
router.put('/:id', authenticateToken, requireAdmin, validateCourse, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('instructor', 'name avatar bio');

    res.json({
      message: 'Course updated successfully',
      course: updatedCourse
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/courses/:id
// @desc    Delete course
// @access  Private (Admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/lessons
// @desc    Add lesson to course
// @access  Private (Admin)
router.post('/:id/lessons', authenticateToken, requireAdmin, validateLesson, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const {
      title,
      content,
      videoUrl,
      duration,
      order,
      resources,
      quiz
    } = req.body;

    course.lessons.push({
      title,
      content,
      videoUrl,
      duration,
      order,
      resources: resources || [],
      quiz
    });

    // Sort lessons by order
    course.lessons.sort((a, b) => a.order - b.order);

    await course.save();

    res.status(201).json({
      message: 'Lesson added successfully',
      lesson: course.lessons[course.lessons.length - 1]
    });
  } catch (error) {
    console.error('Add lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/courses/:id/lessons/:lessonId
// @desc    Update lesson
// @access  Private (Admin)
router.put('/:id/lessons/:lessonId', authenticateToken, requireAdmin, validateLesson, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const lesson = course.lessons.id(req.params.lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    Object.assign(lesson, req.body);
    
    // Sort lessons by order
    course.lessons.sort((a, b) => a.order - b.order);

    await course.save();

    res.json({
      message: 'Lesson updated successfully',
      lesson
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/courses/:id/lessons/:lessonId
// @desc    Delete lesson
// @access  Private (Admin)
router.delete('/:id/lessons/:lessonId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const lesson = course.lessons.id(req.params.lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    course.lessons.pull(req.params.lessonId);
    await course.save();

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll in course
// @access  Private
router.post('/:id/enroll', authenticateToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    if (course.status !== 'published') {
      return res.status(400).json({ message: 'Course is not available for enrollment' });
    }
    
    // Check if already enrolled
    if (course.isUserEnrolled(req.user._id)) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }
    
    // For paid courses, you would typically integrate with a payment processor here
    // For now, we'll allow free enrollment
    
    await course.enrollUser(req.user._id);
    
    // Update user's enrolled courses
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { 'courseProgress.enrolledCourses': req.params.id }
    });
    
    res.json({ message: 'Successfully enrolled in course' });
  } catch (error) {
    console.error('Enroll course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/lessons/:lessonId/complete
// @desc    Mark lesson as completed
// @access  Private
router.post('/:id/lessons/:lessonId/complete', authenticateToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled
    if (!course.isUserEnrolled(req.user._id)) {
      return res.status(403).json({ message: 'You must be enrolled to access this course' });
    }
    
    const lesson = course.lessons.id(req.params.lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    await course.updateUserProgress(req.user._id, req.params.lessonId);
    
    // Update user's course progress
    const user = await User.findById(req.user._id);
    const courseProgress = user.courseProgress.courses.find(
      cp => cp.courseId.toString() === req.params.id
    );
    
    if (courseProgress) {
      if (!courseProgress.completedLessons.includes(req.params.lessonId)) {
        courseProgress.completedLessons.push(req.params.lessonId);
        courseProgress.lastAccessedAt = new Date();
        
        // Calculate progress percentage
        courseProgress.progressPercentage = Math.round(
          (courseProgress.completedLessons.length / course.lessons.length) * 100
        );
        
        // Check if course is completed
        if (courseProgress.progressPercentage === 100) {
          courseProgress.completedAt = new Date();
          courseProgress.certificateIssued = true;
        }
        
        await user.save();
      }
    }
    
    const userProgress = course.getUserProgress(req.user._id);
    const nextLesson = course.getNextLesson(req.user._id);
    
    res.json({ 
      message: 'Lesson marked as completed',
      progress: userProgress,
      nextLesson
    });
  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/review
// @desc    Add review to course
// @access  Private
router.post('/:id/review', authenticateToken, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment must not exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { rating, comment } = req.body;
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled
    if (!course.isUserEnrolled(req.user._id)) {
      return res.status(403).json({ message: 'You must be enrolled to review this course' });
    }
    
    await course.addReview(req.user._id, rating, comment);
    
    res.json({ message: 'Review added successfully' });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/:id/progress
// @desc    Get user's course progress
// @access  Private
router.get('/:id/progress', authenticateToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled
    if (!course.isUserEnrolled(req.user._id)) {
      return res.status(403).json({ message: 'You must be enrolled to view progress' });
    }
    
    const progress = course.getUserProgress(req.user._id);
    const nextLesson = course.getNextLesson(req.user._id);
    
    res.json({ 
      progress,
      nextLesson
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;