const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const App = require('../models/App');
const Course = require('../models/Course');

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

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -verificationToken -resetPasswordToken -githubAccessToken')
      .populate('courseProgress.courseId', 'title thumbnail')
      .populate('purchasedApps.appId', 'title icon price');

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authenticateToken, [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must not exceed 500 characters'),
  body('website')
    .optional()
    .isURL()
    .withMessage('Please provide a valid website URL'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location must not exceed 100 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, bio, website, location, avatar } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (website !== undefined) updateData.website = website;
    if (location !== undefined) updateData.location = location;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -githubAccessToken');

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', authenticateToken, [
  body('theme')
    .optional()
    .isIn(['light', 'dark', 'system'])
    .withMessage('Theme must be light, dark, or system'),
  body('notifications.email')
    .optional()
    .isBoolean()
    .withMessage('Email notifications must be a boolean'),
  body('notifications.marketing')
    .optional()
    .isBoolean()
    .withMessage('Marketing notifications must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { theme, notifications } = req.body;
    
    const updateData = {};
    if (theme) updateData['preferences.theme'] = theme;
    if (notifications) {
      if (notifications.email !== undefined) updateData['preferences.notifications.email'] = notifications.email;
      if (notifications.marketing !== undefined) updateData['preferences.notifications.marketing'] = notifications.marketing;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -githubAccessToken');

    res.json({
      message: 'Preferences updated successfully',
      user
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/developer-profile
// @desc    Update developer profile
// @access  Private
router.put('/developer-profile', authenticateToken, [
  body('company')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company name must not exceed 100 characters'),
  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),
  body('experience')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Experience must not exceed 500 characters'),
  body('portfolio')
    .optional()
    .isURL()
    .withMessage('Portfolio must be a valid URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { company, skills, experience, portfolio } = req.body;
    
    const updateData = {
      isDeveloper: true,
      'developerProfile.company': company || '',
      'developerProfile.skills': skills || [],
      'developerProfile.experience': experience || '',
      'developerProfile.portfolio': portfolio || ''
    };

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -githubAccessToken');

    res.json({
      message: 'Developer profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update developer profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('courseProgress.courseId', 'title thumbnail instructor')
      .populate('purchasedApps.appId', 'title icon developer');

    // Get user's apps if they are a developer
    let userApps = [];
    if (user.isDeveloper) {
      userApps = await App.find({ developer: user._id })
        .select('title icon status stats createdAt')
        .sort({ createdAt: -1 });
    }

    // Get user's courses if they are an instructor
    let userCourses = [];
    if (user.role === 'admin' || user.isDeveloper) {
      userCourses = await Course.find({ instructor: user._id })
        .select('title thumbnail status stats createdAt')
        .sort({ createdAt: -1 });
    }

    // Calculate dashboard stats
    const stats = {
      totalCourses: user.courseProgress.length,
      completedCourses: user.courseProgress.filter(cp => cp.progress === 100).length,
      totalApps: user.purchasedApps.length,
      publishedApps: userApps.filter(app => app.status === 'approved').length,
      publishedCourses: userCourses.filter(course => course.status === 'published').length
    };

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        isDeveloper: user.isDeveloper,
        preferences: user.preferences
      },
      stats,
      recentCourses: user.courseProgress.slice(0, 5),
      recentApps: user.purchasedApps.slice(0, 5),
      userApps: userApps.slice(0, 5),
      userCourses: userCourses.slice(0, 5)
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/course-progress/:courseId
// @desc    Get user's progress for a specific course
// @access  Private
router.get('/course-progress/:courseId', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const user = await User.findById(req.user._id);
    const progress = user.getCourseProgress(courseId);
    
    if (!progress) {
      return res.status(404).json({ message: 'Course progress not found' });
    }

    res.json({ progress });
  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/course-progress/:courseId/lesson/:lessonId
// @desc    Mark lesson as completed
// @access  Private
router.post('/course-progress/:courseId/lesson/:lessonId', authenticateToken, async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    
    const user = await User.findById(req.user._id);
    await user.updateCourseProgress(courseId, lessonId);
    
    // Also update course progress
    const course = await Course.findById(courseId);
    if (course) {
      await course.updateUserProgress(user._id, lessonId);
    }

    res.json({ message: 'Lesson marked as completed' });
  } catch (error) {
    console.error('Update course progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users (Admin only)
// @desc    Get all users
// @access  Private (Admin)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const users = await User.find()
      .select('-password -verificationToken -resetPasswordToken -githubAccessToken')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await User.countDocuments();
    
    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/:id/role (Admin only)
// @desc    Update user role
// @access  Private (Admin)
router.put('/:id/role', authenticateToken, requireAdmin, [
  body('role')
    .isIn(['user', 'admin', 'developer'])
    .withMessage('Role must be user, admin, or developer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { role } = req.body;
    
    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -githubAccessToken');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User role updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/:id/status (Admin only)
// @desc    Activate/deactivate user account
// @access  Private (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -githubAccessToken');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: `User account ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;