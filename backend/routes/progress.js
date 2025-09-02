const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { requireAuth } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);

// Enroll in a course
router.post('/enroll/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if already enrolled
    const existingProgress = await Progress.findOne({ user: userId, course: courseId });
    if (existingProgress) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    // Create initial progress with lesson structure
    const lessonProgress = course.lessons.map(lesson => ({
      lessonId: lesson._id,
      lessonTitle: lesson.title,
      completed: false,
      timeSpent: 0,
      videoProgress: {
        currentTime: 0,
        duration: lesson.duration || 0,
        watchPercentage: 0
      }
    }));

    const progress = new Progress({
      user: userId,
      course: courseId,
      status: 'enrolled',
      lessonProgress
    });

    await progress.save();
    await progress.populate(['user', 'course']);

    res.status(201).json({
      message: 'Successfully enrolled in course',
      progress
    });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    res.status(500).json({ error: 'Failed to enroll in course' });
  }
});

// Get user's course progress
router.get('/course/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    const progress = await Progress.findOne({ user: userId, course: courseId })
      .populate('course', 'title description lessons')
      .populate('user', 'name email avatar');

    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    res.json(progress);
  } catch (error) {
    console.error('Error fetching course progress:', error);
    res.status(500).json({ error: 'Failed to fetch course progress' });
  }
});

// Get all user's course progress
router.get('/my-courses', async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: userId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const progressList = await Progress.find(query)
      .populate('course', 'title description thumbnail price category instructor')
      .sort({ lastActivityDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Progress.countDocuments(query);

    res.json({
      courses: progressList,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching user courses:', error);
    res.status(500).json({ error: 'Failed to fetch user courses' });
  }
});

// Update lesson progress
router.put('/lesson/:courseId/:lessonId', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user._id;
    const { 
      completed, 
      timeSpent, 
      videoProgress, 
      notes, 
      bookmarked 
    } = req.body;

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    // Find the lesson in course to get title
    const course = await Course.findById(courseId);
    const lesson = course.lessons.find(l => l._id.toString() === lessonId);
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const updateData = {
      lessonTitle: lesson.title
    };

    if (completed !== undefined) {
      updateData.completed = completed;
      if (completed) {
        updateData.completedAt = new Date();
      }
    }

    if (timeSpent !== undefined) {
      updateData.timeSpent = timeSpent;
    }

    if (videoProgress) {
      updateData.videoProgress = videoProgress;
      // Auto-complete if watched 90% or more
      if (videoProgress.watchPercentage >= 90 && !updateData.completed) {
        updateData.completed = true;
        updateData.completedAt = new Date();
      }
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    if (bookmarked !== undefined) {
      updateData.bookmarked = bookmarked;
    }

    progress.updateLessonProgress(lessonId, updateData);
    await progress.save();

    res.json({
      message: 'Lesson progress updated successfully',
      progress: progress.lessonProgress.find(l => l.lessonId.toString() === lessonId),
      overallProgress: {
        completionPercentage: progress.completionPercentage,
        status: progress.status,
        completedLessonsCount: progress.completedLessonsCount,
        totalLessonsCount: progress.totalLessonsCount
      }
    });
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    res.status(500).json({ error: 'Failed to update lesson progress' });
  }
});

// Submit quiz results
router.post('/quiz/:courseId/:lessonId', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user._id;
    const { score, answers, passed } = req.body;

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    progress.submitQuizResults(lessonId, score, passed);
    await progress.save();

    res.json({
      message: 'Quiz results submitted successfully',
      score,
      passed,
      overallProgress: {
        completionPercentage: progress.completionPercentage,
        status: progress.status,
        averageQuizScore: progress.averageQuizScore
      }
    });
  } catch (error) {
    console.error('Error submitting quiz results:', error);
    res.status(500).json({ error: 'Failed to submit quiz results' });
  }
});

// Add/update lesson notes
router.post('/notes/:courseId/:lessonId', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user._id;
    const { content, timestamp } = req.body;

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    const lessonIndex = progress.lessonProgress.findIndex(
      lesson => lesson.lessonId.toString() === lessonId
    );

    if (lessonIndex === -1) {
      return res.status(404).json({ error: 'Lesson not found in progress' });
    }

    const lesson = progress.lessonProgress[lessonIndex];
    lesson.notes = lesson.notes || [];
    lesson.notes.push({
      content,
      timestamp: timestamp || 0,
      createdAt: new Date()
    });

    lesson.lastAccessedAt = new Date();
    await progress.save();

    res.json({
      message: 'Note added successfully',
      notes: lesson.notes
    });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ error: 'Failed to add note' });
  }
});

// Get lesson notes
router.get('/notes/:courseId/:lessonId', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user._id;

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    const lesson = progress.lessonProgress.find(
      lesson => lesson.lessonId.toString() === lessonId
    );

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found in progress' });
    }

    res.json({
      notes: lesson.notes || [],
      bookmarked: lesson.bookmarked || false
    });
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// Toggle lesson bookmark
router.put('/bookmark/:courseId/:lessonId', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user._id;
    const { bookmarked } = req.body;

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    progress.updateLessonProgress(lessonId, { bookmarked });
    await progress.save();

    res.json({
      message: bookmarked ? 'Lesson bookmarked' : 'Bookmark removed',
      bookmarked
    });
  } catch (error) {
    console.error('Error updating bookmark:', error);
    res.status(500).json({ error: 'Failed to update bookmark' });
  }
});

// Get user's learning statistics
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;

    const progressList = await Progress.find({ user: userId })
      .populate('course', 'title category');

    const stats = {
      totalCourses: progressList.length,
      completedCourses: progressList.filter(p => p.status === 'completed').length,
      inProgressCourses: progressList.filter(p => p.status === 'in_progress').length,
      totalTimeSpent: progressList.reduce((total, p) => total + p.totalTimeSpent, 0),
      currentStreak: Math.max(...progressList.map(p => p.currentStreak), 0),
      longestStreak: Math.max(...progressList.map(p => p.longestStreak), 0),
      averageCompletion: progressList.length > 0 
        ? Math.round(progressList.reduce((total, p) => total + p.completionPercentage, 0) / progressList.length)
        : 0,
      certificatesEarned: progressList.filter(p => p.certificateIssued).length,
      categoriesStudied: [...new Set(progressList.map(p => p.course.category))].length,
      recentActivity: progressList
        .sort((a, b) => new Date(b.lastActivityDate) - new Date(a.lastActivityDate))
        .slice(0, 5)
        .map(p => ({
          courseTitle: p.course.title,
          lastActivity: p.lastActivityDate,
          progress: p.completionPercentage,
          status: p.status
        }))
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching learning stats:', error);
    res.status(500).json({ error: 'Failed to fetch learning statistics' });
  }
});

// Submit course review
router.post('/review/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    progress.rating = rating;
    progress.review = review;
    progress.reviewedAt = new Date();

    await progress.save();

    res.json({
      message: 'Review submitted successfully',
      rating,
      review
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// Get course reviews (for course page)
router.get('/reviews/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const reviews = await Progress.find({ 
      course: courseId, 
      rating: { $exists: true },
      review: { $exists: true, $ne: '' }
    })
      .populate('user', 'name avatar')
      .select('rating review reviewedAt user')
      .sort({ reviewedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Progress.countDocuments({ 
      course: courseId, 
      rating: { $exists: true } 
    });

    // Calculate average rating
    const ratingStats = await Progress.aggregate([
      { $match: { course: mongoose.Types.ObjectId(courseId), rating: { $exists: true } } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalRatings: { $sum: 1 },
          ratingDistribution: {
            $push: '$rating'
          }
        }
      }
    ]);

    const stats = ratingStats[0] || { averageRating: 0, totalRatings: 0 };

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      ratingStats: {
        averageRating: Math.round(stats.averageRating * 10) / 10,
        totalRatings: stats.totalRatings
      }
    });
  } catch (error) {
    console.error('Error fetching course reviews:', error);
    res.status(500).json({ error: 'Failed to fetch course reviews' });
  }
});

module.exports = router;