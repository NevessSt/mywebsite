const express = require('express');
const router = express.Router();
const AppPermission = require('../models/AppPermission');
const App = require('../models/App');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Rate limiting for permission requests
const permissionRequestLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many permission requests, please try again tomorrow.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Submit permission request
router.post('/request/:appId', requireAuth, permissionRequestLimit, async (req, res) => {
  try {
    const { appId } = req.params;
    const userId = req.user._id;
    const {
      permissionType,
      requestReason,
      companyName,
      companyWebsite,
      useCase
    } = req.body;

    // Validate required fields
    if (!permissionType || !requestReason || !useCase) {
      return res.status(400).json({ 
        error: 'Permission type, request reason, and use case are required' 
      });
    }

    // Check if app exists
    const app = await App.findById(appId);
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }

    // Check if user already has a pending or approved request for this app
    const existingRequest = await AppPermission.findOne({
      user: userId,
      app: appId,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ 
        error: 'You already have a pending or approved request for this app' 
      });
    }

    // Create permission request
    const permissionRequest = new AppPermission({
      user: userId,
      app: appId,
      permissionType,
      requestReason,
      companyName,
      companyWebsite,
      useCase,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      referrer: req.get('Referer')
    });

    // Set payment details if app requires payment
    if (app.price > 0) {
      permissionRequest.payment = {
        amount: app.price,
        currency: 'USD',
        paymentMethod: 'stripe',
        paymentStatus: 'pending'
      };
    }

    await permissionRequest.save();
    await permissionRequest.populate(['user', 'app']);

    res.status(201).json({
      message: 'Permission request submitted successfully',
      request: permissionRequest
    });
  } catch (error) {
    console.error('Error submitting permission request:', error);
    res.status(500).json({ error: 'Failed to submit permission request' });
  }
});

// Get user's permission requests
router.get('/my-requests', requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: userId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const requests = await AppPermission.find(query)
      .populate('app', 'title description thumbnail price category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AppPermission.countDocuments(query);

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching user requests:', error);
    res.status(500).json({ error: 'Failed to fetch permission requests' });
  }
});

// Get user's active permissions
router.get('/active', requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const activePermissions = await AppPermission.findActivePermissions(userId);

    res.json({
      permissions: activePermissions,
      count: activePermissions.length
    });
  } catch (error) {
    console.error('Error fetching active permissions:', error);
    res.status(500).json({ error: 'Failed to fetch active permissions' });
  }
});

// Get specific permission details
router.get('/:permissionId', requireAuth, async (req, res) => {
  try {
    const { permissionId } = req.params;
    const userId = req.user._id;

    const permission = await AppPermission.findOne({
      _id: permissionId,
      user: userId
    }).populate(['app', 'reviewedBy']);

    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    res.json(permission);
  } catch (error) {
    console.error('Error fetching permission details:', error);
    res.status(500).json({ error: 'Failed to fetch permission details' });
  }
});

// Add message to permission request
router.post('/:permissionId/message', requireAuth, async (req, res) => {
  try {
    const { permissionId } = req.params;
    const userId = req.user._id;
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const permission = await AppPermission.findOne({
      _id: permissionId,
      user: userId
    });

    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    await permission.addMessage(userId, message.trim());

    res.json({
      message: 'Message added successfully',
      messages: permission.messages
    });
  } catch (error) {
    console.error('Error adding message:', error);
    res.status(500).json({ error: 'Failed to add message' });
  }
});

// Generate download link (for approved permissions)
router.post('/:permissionId/download-link', requireAuth, async (req, res) => {
  try {
    const { permissionId } = req.params;
    const userId = req.user._id;

    const permission = await AppPermission.findOne({
      _id: permissionId,
      user: userId,
      status: 'approved'
    }).populate('app');

    if (!permission) {
      return res.status(404).json({ error: 'Approved permission not found' });
    }

    if (!permission.isActive) {
      return res.status(403).json({ error: 'Permission has expired' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const downloadUrl = await permission.generateDownloadLink(baseUrl);

    res.json({
      message: 'Download link generated successfully',
      downloadUrl,
      expiresIn: '24 hours',
      maxDownloads: 3
    });
  } catch (error) {
    console.error('Error generating download link:', error);
    res.status(500).json({ error: 'Failed to generate download link' });
  }
});

// Download app (using secure token)
router.get('/download/:permissionId/:token', async (req, res) => {
  try {
    const { permissionId, token } = req.params;

    const permission = await AppPermission.findById(permissionId)
      .populate('app');

    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    // Find valid download link
    const downloadLink = permission.downloadLinks.find(link => 
      link.url.includes(token) && 
      link.expiresAt > new Date() && 
      link.downloadCount < link.maxDownloads
    );

    if (!downloadLink) {
      return res.status(403).json({ error: 'Invalid or expired download link' });
    }

    // Record download
    downloadLink.downloadCount += 1;
    await permission.recordAccess();

    // In a real implementation, you would serve the actual file here
    // For now, we'll return the app details and download instructions
    res.json({
      message: 'Download authorized',
      app: {
        title: permission.app.title,
        description: permission.app.description,
        downloadUrl: permission.app.downloadUrl || permission.app.githubUrl,
        version: permission.app.version,
        fileSize: permission.app.fileSize
      },
      remainingDownloads: downloadLink.maxDownloads - downloadLink.downloadCount,
      linkExpiresAt: downloadLink.expiresAt
    });
  } catch (error) {
    console.error('Error processing download:', error);
    res.status(500).json({ error: 'Failed to process download' });
  }
});

// Admin routes
router.use('/admin', requireAdmin);

// Get all permission requests (admin)
router.get('/admin/requests', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const requests = await AppPermission.find(query)
      .populate('user', 'name email avatar')
      .populate('app', 'title description thumbnail price category')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AppPermission.countDocuments(query);

    // Get stats
    const stats = {
      pending: await AppPermission.countDocuments({ status: 'pending' }),
      approved: await AppPermission.countDocuments({ status: 'approved' }),
      rejected: await AppPermission.countDocuments({ status: 'rejected' }),
      total: await AppPermission.countDocuments({})
    };

    res.json({
      requests,
      stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching admin requests:', error);
    res.status(500).json({ error: 'Failed to fetch permission requests' });
  }
});

// Approve permission request (admin)
router.put('/admin/:permissionId/approve', async (req, res) => {
  try {
    const { permissionId } = req.params;
    const adminId = req.user._id;
    const { notes, licenseTerms } = req.body;

    const permission = await AppPermission.findById(permissionId)
      .populate(['user', 'app']);

    if (!permission) {
      return res.status(404).json({ error: 'Permission request not found' });
    }

    if (permission.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending requests can be approved' });
    }

    // Update license terms if provided
    if (licenseTerms) {
      permission.licenseTerms = { ...permission.licenseTerms, ...licenseTerms };
    }

    await permission.approve(adminId, notes);

    res.json({
      message: 'Permission request approved successfully',
      permission
    });
  } catch (error) {
    console.error('Error approving permission:', error);
    res.status(500).json({ error: 'Failed to approve permission request' });
  }
});

// Reject permission request (admin)
router.put('/admin/:permissionId/reject', async (req, res) => {
  try {
    const { permissionId } = req.params;
    const adminId = req.user._id;
    const { notes } = req.body;

    const permission = await AppPermission.findById(permissionId)
      .populate(['user', 'app']);

    if (!permission) {
      return res.status(404).json({ error: 'Permission request not found' });
    }

    if (permission.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending requests can be rejected' });
    }

    await permission.reject(adminId, notes);

    res.json({
      message: 'Permission request rejected',
      permission
    });
  } catch (error) {
    console.error('Error rejecting permission:', error);
    res.status(500).json({ error: 'Failed to reject permission request' });
  }
});

// Revoke permission (admin)
router.put('/admin/:permissionId/revoke', async (req, res) => {
  try {
    const { permissionId } = req.params;
    const adminId = req.user._id;
    const { notes } = req.body;

    const permission = await AppPermission.findById(permissionId)
      .populate(['user', 'app']);

    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    if (permission.status !== 'approved') {
      return res.status(400).json({ error: 'Only approved permissions can be revoked' });
    }

    await permission.revoke(adminId, notes);

    res.json({
      message: 'Permission revoked successfully',
      permission
    });
  } catch (error) {
    console.error('Error revoking permission:', error);
    res.status(500).json({ error: 'Failed to revoke permission' });
  }
});

// Add admin message to permission
router.post('/admin/:permissionId/message', async (req, res) => {
  try {
    const { permissionId } = req.params;
    const adminId = req.user._id;
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const permission = await AppPermission.findById(permissionId);

    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    await permission.addMessage(adminId, message.trim(), true);

    res.json({
      message: 'Admin message added successfully',
      messages: permission.messages
    });
  } catch (error) {
    console.error('Error adding admin message:', error);
    res.status(500).json({ error: 'Failed to add admin message' });
  }
});

// Get revenue statistics (admin)
router.get('/admin/revenue-stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const revenueStats = await AppPermission.getRevenueStats(start, end);
    
    const stats = revenueStats[0] || {
      totalRevenue: 0,
      totalSales: 0,
      averageOrderValue: 0
    };

    // Get top selling apps
    const topApps = await AppPermission.aggregate([
      {
        $match: {
          'payment.paymentStatus': 'completed',
          'payment.paidAt': { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$app',
          revenue: { $sum: '$payment.amount' },
          sales: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'apps',
          localField: '_id',
          foreignField: '_id',
          as: 'appDetails'
        }
      },
      {
        $unwind: '$appDetails'
      },
      {
        $project: {
          title: '$appDetails.title',
          revenue: 1,
          sales: 1
        }
      },
      {
        $sort: { revenue: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      ...stats,
      topApps,
      period: {
        startDate: start,
        endDate: end
      }
    });
  } catch (error) {
    console.error('Error fetching revenue stats:', error);
    res.status(500).json({ error: 'Failed to fetch revenue statistics' });
  }
});

module.exports = router;