const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const App = require('../models/App');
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

// Validation middleware for app creation/update
const validateApp = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('shortDescription')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Short description must be between 10 and 200 characters'),
  body('category')
    .isIn(['productivity', 'games', 'education', 'business', 'utilities', 'entertainment', 'social', 'health', 'finance', 'other'])
    .withMessage('Invalid category'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('icon')
    .notEmpty()
    .withMessage('App icon is required')
];

// @route   GET /api/apps
// @desc    Get all approved apps
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const category = req.query.category;
    const search = req.query.search;
    const sort = req.query.sort || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    
    // Build query
    const query = { status: 'approved', isPublic: true };
    
    if (category && category !== 'all') {
      query.category = category;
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
    } else if (sort === 'downloads') {
      sortObj['stats.downloads'] = order;
    } else if (sort === 'price') {
      sortObj.price = order;
    } else {
      sortObj.createdAt = order;
    }
    
    const apps = await App.find(query)
      .populate('developer', 'name avatar githubUsername')
      .select('-reviews') // Exclude reviews for performance
      .sort(sortObj)
      .skip(skip)
      .limit(limit);
    
    const total = await App.countDocuments(query);
    
    res.json({
      apps,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get apps error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/apps/featured
// @desc    Get featured apps
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const apps = await App.find({
      status: 'approved',
      isPublic: true,
      isFeatured: true,
      $or: [
        { featuredUntil: { $exists: false } },
        { featuredUntil: { $gte: new Date() } }
      ]
    })
    .populate('developer', 'name avatar githubUsername')
    .select('-reviews')
    .sort({ 'stats.rating.average': -1 })
    .limit(6);
    
    res.json({ apps });
  } catch (error) {
    console.error('Get featured apps error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/apps/categories
// @desc    Get app categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await App.aggregate([
      { $match: { status: 'approved', isPublic: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/apps/:id
// @desc    Get app by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const app = await App.findById(req.params.id)
      .populate('developer', 'name avatar bio githubUsername website location')
      .populate('reviews.user', 'name avatar');
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    // Check if app is public or user is the developer/admin
    if (!app.isPublic && app.status !== 'approved') {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
          const user = await User.findById(decoded.userId);
          
          if (!user || (user._id.toString() !== app.developer._id.toString() && user.role !== 'admin')) {
            return res.status(403).json({ message: 'Access denied' });
          }
        } catch (error) {
          return res.status(403).json({ message: 'Access denied' });
        }
      } else {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    
    // Increment view count
    await app.incrementViews();
    
    res.json({ app });
  } catch (error) {
    console.error('Get app error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/apps
// @desc    Create new app
// @access  Private (Developer)
router.post('/', authenticateToken, validateApp, async (req, res) => {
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
      tags,
      price,
      currency,
      icon,
      screenshots,
      downloadUrl,
      demoUrl,
      sourceCodeUrl,
      githubRepo,
      version,
      size,
      requirements
    } = req.body;

    const app = new App({
      title,
      description,
      shortDescription,
      category,
      tags: tags || [],
      price,
      currency: currency || 'USD',
      developer: req.user._id,
      icon,
      screenshots: screenshots || [],
      downloadUrl,
      demoUrl,
      sourceCodeUrl,
      githubRepo,
      version: version || '1.0.0',
      size,
      requirements
    });

    await app.save();
    
    // Populate developer info
    await app.populate('developer', 'name avatar githubUsername');

    res.status(201).json({
      message: 'App created successfully',
      app
    });
  } catch (error) {
    console.error('Create app error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/apps/:id
// @desc    Update app
// @access  Private (Developer/Admin)
router.put('/:id', authenticateToken, validateApp, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    // Check if user is the developer or admin
    if (app.developer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updateData = req.body;
    
    // If app was approved and developer is updating, set status back to pending
    if (app.status === 'approved' && req.user.role !== 'admin') {
      updateData.status = 'pending';
    }

    const updatedApp = await App.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('developer', 'name avatar githubUsername');

    res.json({
      message: 'App updated successfully',
      app: updatedApp
    });
  } catch (error) {
    console.error('Update app error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/apps/:id
// @desc    Delete app
// @access  Private (Developer/Admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    // Check if user is the developer or admin
    if (app.developer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await App.findByIdAndDelete(req.params.id);

    res.json({ message: 'App deleted successfully' });
  } catch (error) {
    console.error('Delete app error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/apps/:id/review
// @desc    Add review to app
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
    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    // Check if user has purchased the app
    const user = await User.findById(req.user._id);
    const hasPurchased = user.hasPurchasedApp(app._id);
    
    await app.addReview(req.user._id, rating, comment, hasPurchased);
    
    res.json({ message: 'Review added successfully' });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/apps/:id/download
// @desc    Record app download
// @access  Public
router.post('/:id/download', async (req, res) => {
  try {
    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    if (app.status !== 'approved') {
      return res.status(403).json({ message: 'App is not available for download' });
    }
    
    await app.incrementDownloads();
    
    res.json({ 
      message: 'Download recorded',
      downloadUrl: app.downloadUrl
    });
  } catch (error) {
    console.error('Record download error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/apps/:id/external-link
// @desc    Request external link permission
// @access  Private (Developer)
router.post('/:id/external-link', authenticateToken, [
  body('platform')
    .isIn(['google-play', 'app-store', 'microsoft-store', 'steam', 'itch-io', 'github', 'website', 'other'])
    .withMessage('Invalid platform'),
  body('url')
    .isURL()
    .withMessage('Please provide a valid URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { platform, url } = req.body;
    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    // Check if user is the developer
    if (app.developer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Check if external link already exists for this platform
    const existingLink = app.externalLinks.find(link => link.platform === platform);
    
    if (existingLink) {
      existingLink.url = url;
      existingLink.requestedAt = new Date();
      existingLink.isActive = false; // Reset approval status
      existingLink.approvedAt = undefined;
      existingLink.approvedBy = undefined;
    } else {
      app.externalLinks.push({
        platform,
        url,
        isActive: false
      });
    }
    
    await app.save();
    
    res.json({ message: 'External link request submitted for approval' });
  } catch (error) {
    console.error('Request external link error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes

// @route   GET /api/apps/admin/pending
// @desc    Get pending apps for approval
// @access  Private (Admin)
router.get('/admin/pending', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const apps = await App.find({ status: 'pending' })
      .populate('developer', 'name email avatar githubUsername')
      .sort({ createdAt: -1 });
    
    res.json({ apps });
  } catch (error) {
    console.error('Get pending apps error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/apps/:id/approve
// @desc    Approve/reject app
// @access  Private (Admin)
router.put('/:id/approve', authenticateToken, requireAdmin, [
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be approved or rejected'),
  body('moderationNotes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Moderation notes must not exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, moderationNotes } = req.body;
    
    const app = await App.findByIdAndUpdate(
      req.params.id,
      {
        status,
        moderationNotes,
        publishedAt: status === 'approved' ? new Date() : undefined
      },
      { new: true }
    ).populate('developer', 'name email');
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    res.json({
      message: `App ${status} successfully`,
      app
    });
  } catch (error) {
    console.error('Approve app error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/apps/:id/external-link/:linkId/approve
// @desc    Approve external link
// @access  Private (Admin)
router.put('/:id/external-link/:linkId/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const app = await App.findById(req.params.id);
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    
    const link = app.externalLinks.id(req.params.linkId);
    
    if (!link) {
      return res.status(404).json({ message: 'External link not found' });
    }
    
    link.isActive = true;
    link.approvedAt = new Date();
    link.approvedBy = req.user._id;
    
    await app.save();
    
    res.json({ message: 'External link approved successfully' });
  } catch (error) {
    console.error('Approve external link error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;