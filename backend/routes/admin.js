const express = require('express');
const router = express.Router();
const User = require('../models/User');
const App = require('../models/App');
const Course = require('../models/Course');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Middleware to ensure user is admin
router.use(requireAuth);
router.use(requireAdmin);

// Get admin dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [userCount, appCount, courseCount] = await Promise.all([
      User.countDocuments(),
      App.countDocuments(),
      Course.countDocuments()
    ]);

    // Calculate growth percentages (mock data for now)
    const stats = {
      users: {
        total: userCount,
        growth: '+23%',
        thisMonth: Math.floor(userCount * 0.15)
      },
      apps: {
        total: appCount,
        growth: '+12%',
        thisMonth: Math.floor(appCount * 0.08)
      },
      courses: {
        total: courseCount,
        growth: '+8%',
        thisMonth: Math.floor(courseCount * 0.05)
      },
      revenue: {
        total: '$12,345',
        growth: '+15%',
        thisMonth: '$1,850'
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to fetch admin statistics' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Get all apps
router.get('/apps', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const apps = await App.find()
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await App.countDocuments();

    res.json({
      apps,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching apps:', error);
    res.status(500).json({ error: 'Failed to fetch apps' });
  }
});

// Create new app
router.post('/apps', async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      downloadUrl,
      githubUrl,
      images,
      features,
      technologies
    } = req.body;

    const app = new App({
      name,
      description,
      category,
      price: price || 0,
      downloadUrl,
      githubUrl,
      images: images || [],
      features: features || [],
      technologies: technologies || [],
      owner: req.user._id,
      status: 'published'
    });

    await app.save();
    await app.populate('owner', 'name email');

    res.status(201).json(app);
  } catch (error) {
    console.error('Error creating app:', error);
    res.status(500).json({ error: 'Failed to create app' });
  }
});

// Update app
router.put('/apps/:id', async (req, res) => {
  try {
    const app = await App.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('owner', 'name email');

    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }

    res.json(app);
  } catch (error) {
    console.error('Error updating app:', error);
    res.status(500).json({ error: 'Failed to update app' });
  }
});

// Delete app
router.delete('/apps/:id', async (req, res) => {
  try {
    const app = await App.findByIdAndDelete(req.params.id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }

    res.json({ message: 'App deleted successfully' });
  } catch (error) {
    console.error('Error deleting app:', error);
    res.status(500).json({ error: 'Failed to delete app' });
  }
});

// Get all courses
router.get('/courses', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const courses = await Course.find()
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Course.countDocuments();

    res.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Create new course
router.post('/courses', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      duration,
      level,
      thumbnail,
      lessons,
      requirements,
      whatYouWillLearn
    } = req.body;

    const course = new Course({
      title,
      description,
      category,
      price: price || 0,
      duration,
      level,
      thumbnail,
      lessons: lessons || [],
      requirements: requirements || [],
      whatYouWillLearn: whatYouWillLearn || [],
      instructor: req.user._id,
      status: 'published'
    });

    await course.save();
    await course.populate('instructor', 'name email');

    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update course
router.put('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('instructor', 'name email');

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete course
router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Get recent activity
router.get('/activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get recent users, apps, and courses
    const [recentUsers, recentApps, recentCourses] = await Promise.all([
      User.find().sort({ createdAt: -1 }).limit(3).select('name email createdAt'),
      App.find().sort({ createdAt: -1 }).limit(3).select('name createdAt'),
      Course.find().sort({ createdAt: -1 }).limit(3).select('title createdAt')
    ]);

    // Combine and format activity
    const activity = [];
    
    recentUsers.forEach(user => {
      activity.push({
        type: 'user_registered',
        message: `New user ${user.name} registered`,
        timestamp: user.createdAt,
        data: { userId: user._id, userName: user.name }
      });
    });

    recentApps.forEach(app => {
      activity.push({
        type: 'app_created',
        message: `New app "${app.name}" was created`,
        timestamp: app.createdAt,
        data: { appId: app._id, appName: app.name }
      });
    });

    recentCourses.forEach(course => {
      activity.push({
        type: 'course_created',
        message: `New course "${course.title}" was created`,
        timestamp: course.createdAt,
        data: { courseId: course._id, courseTitle: course.title }
      });
    });

    // Sort by timestamp and limit
    activity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const limitedActivity = activity.slice(0, limit);

    res.json(limitedActivity);
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// Update site settings
router.put('/settings', async (req, res) => {
  try {
    const { siteTitle, siteDescription, adminEmail, contactEmail } = req.body;
    
    // In a real app, you'd store these in a settings collection
    // For now, we'll just return success
    const settings = {
      siteTitle: siteTitle || 'Your Business Website',
      siteDescription: siteDescription || 'Professional web development and mobile app services',
      adminEmail: adminEmail || 'admin@example.com',
      contactEmail: contactEmail || 'contact@example.com',
      updatedAt: new Date()
    };

    res.json(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Get site settings
router.get('/settings', async (req, res) => {
  try {
    // In a real app, you'd fetch these from a settings collection
    const settings = {
      siteTitle: 'Your Business Website',
      siteDescription: 'Professional web development and mobile app services',
      adminEmail: 'admin@example.com',
      contactEmail: 'contact@example.com'
    };

    res.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

module.exports = router;