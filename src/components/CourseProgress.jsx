import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PlayIcon,
  PauseIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ClockIcon,
  StarIcon,
  DocumentTextIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import {
  BookmarkIcon as BookmarkSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon,
  StarIcon as StarSolidIcon
} from '@heroicons/react/24/solid';
import { useTheme } from '../contexts/ThemeContext';

const CourseProgress = ({ courseId, onProgressUpdate }) => {
  const { isDarkMode } = useTheme();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [videoProgress, setVideoProgress] = useState({ currentTime: 0, duration: 0 });
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    fetchProgress();
  }, [courseId]);

  const fetchProgress = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/progress/course/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Not enrolled, show enrollment option
          setProgress(null);
        } else {
          throw new Error('Failed to fetch progress');
        }
        return;
      }

      const data = await response.json();
      setProgress(data);
      if (data.lessonProgress.length > 0) {
        setSelectedLesson(data.lessonProgress[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const enrollInCourse = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/progress/enroll/${courseId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to enroll in course');
      }

      await fetchProgress();
      if (onProgressUpdate) onProgressUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateLessonProgress = async (lessonId, updateData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/progress/lesson/${courseId}/${lessonId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error('Failed to update progress');
      }

      const data = await response.json();
      await fetchProgress();
      if (onProgressUpdate) onProgressUpdate();
      return data;
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleLessonComplete = async (lessonId, completed) => {
    await updateLessonProgress(lessonId, { completed });
  };

  const updateVideoProgress = async (lessonId, videoData) => {
    await updateLessonProgress(lessonId, { videoProgress: videoData });
  };

  const toggleBookmark = async (lessonId, bookmarked) => {
    await updateLessonProgress(lessonId, { bookmarked });
  };

  const addNote = async (lessonId, content, timestamp = 0) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/progress/notes/${courseId}/${lessonId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content, timestamp })
      });

      if (!response.ok) {
        throw new Error('Failed to add note');
      }

      await fetchProgress();
      setNotes('');
    } catch (err) {
      setError(err.message);
    }
  };

  const submitReview = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/progress/review/${courseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, review })
      });

      if (!response.ok) {
        throw new Error('Failed to submit review');
      }

      await fetchProgress();
      setShowReviewModal(false);
      setRating(0);
      setReview('');
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
          isDarkMode ? 'border-blue-400' : 'border-blue-600'
        }`}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 rounded-lg border ${
        isDarkMode 
          ? 'bg-red-900/20 border-red-800 text-red-400' 
          : 'bg-red-50 border-red-200 text-red-600'
      }`}>
        <p>Error: {error}</p>
        <button
          onClick={fetchProgress}
          className={`mt-2 px-4 py-2 rounded-lg ${
            isDarkMode
              ? 'bg-red-800 hover:bg-red-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className={`p-8 rounded-lg border text-center ${
        isDarkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <AcademicCapIcon className={`h-16 w-16 mx-auto mb-4 ${
          isDarkMode ? 'text-gray-400' : 'text-gray-500'
        }`} />
        <h3 className={`text-xl font-semibold mb-2 ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}>
          Enroll in Course
        </h3>
        <p className={`mb-6 ${
          isDarkMode ? 'text-gray-300' : 'text-gray-600'
        }`}>
          Start your learning journey by enrolling in this course.
        </p>
        <button
          onClick={enrollInCourse}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Enroll Now
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <div className={`p-6 rounded-lg border ${
        isDarkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-xl font-semibold ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Course Progress
          </h3>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            progress.status === 'completed'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : progress.status === 'in_progress'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
          }`}>
            {progress.status.replace('_', ' ').toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className={`text-2xl font-bold ${
              isDarkMode ? 'text-blue-400' : 'text-blue-600'
            }`}>
              {Math.round(progress.completionPercentage)}%
            </div>
            <div className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Complete
            </div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${
              isDarkMode ? 'text-green-400' : 'text-green-600'
            }`}>
              {progress.completedLessonsCount}
            </div>
            <div className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Lessons Done
            </div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${
              isDarkMode ? 'text-purple-400' : 'text-purple-600'
            }`}>
              {formatTime(progress.totalTimeSpent)}
            </div>
            <div className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Time Spent
            </div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${
              isDarkMode ? 'text-orange-400' : 'text-orange-600'
            }`}>
              {progress.currentStreak}
            </div>
            <div className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Day Streak
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className={`w-full bg-gray-200 rounded-full h-3 ${
          isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
        }`}>
          <motion.div
            className="bg-blue-600 h-3 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress.completionPercentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Lesson List */}
      <div className={`p-6 rounded-lg border ${
        isDarkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <h3 className={`text-xl font-semibold mb-4 ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}>
          Lessons
        </h3>
        
        <div className="space-y-3">
          {progress.lessonProgress.map((lesson, index) => (
            <motion.div
              key={lesson.lessonId}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${
                selectedLesson?.lessonId === lesson.lessonId
                  ? isDarkMode
                    ? 'bg-blue-900/20 border-blue-700'
                    : 'bg-blue-50 border-blue-200'
                  : isDarkMode
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
              onClick={() => setSelectedLesson(lesson)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {lesson.completed ? (
                      <CheckCircleSolidIcon className="h-6 w-6 text-green-500" />
                    ) : (
                      <div className={`h-6 w-6 rounded-full border-2 ${
                        isDarkMode ? 'border-gray-400' : 'border-gray-300'
                      }`} />
                    )}
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {index + 1}. {lesson.lessonTitle}
                    </h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className={`text-sm flex items-center ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        <ClockIcon className="h-4 w-4 mr-1" />
                        {formatTime(lesson.timeSpent)}
                      </span>
                      {lesson.videoProgress.watchPercentage > 0 && (
                        <span className={`text-sm ${
                          isDarkMode ? 'text-blue-400' : 'text-blue-600'
                        }`}>
                          {Math.round(lesson.videoProgress.watchPercentage)}% watched
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(lesson.lessonId, !lesson.bookmarked);
                    }}
                    className={`p-1 rounded ${
                      lesson.bookmarked
                        ? 'text-yellow-500'
                        : isDarkMode
                        ? 'text-gray-400 hover:text-yellow-400'
                        : 'text-gray-500 hover:text-yellow-500'
                    }`}
                  >
                    {lesson.bookmarked ? (
                      <BookmarkSolidIcon className="h-5 w-5" />
                    ) : (
                      <BookmarkIcon className="h-5 w-5" />
                    )}
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLessonComplete(lesson.lessonId, !lesson.completed);
                    }}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      lesson.completed
                        ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400'
                    }`}
                  >
                    {lesson.completed ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </div>
              
              {/* Progress bar for video */}
              {lesson.videoProgress.duration > 0 && (
                <div className={`mt-3 w-full bg-gray-200 rounded-full h-2 ${
                  isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
                }`}>
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${lesson.videoProgress.watchPercentage}%` }}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Course Review */}
      {progress.status === 'completed' && !progress.rating && (
        <div className={`p-6 rounded-lg border ${
          isDarkMode 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Rate This Course
          </h3>
          <p className={`mb-4 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Help other learners by sharing your experience with this course.
          </p>
          <button
            onClick={() => setShowReviewModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Write Review
          </button>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full mx-4`}>
            <h3 className={`text-xl font-semibold mb-4 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Rate & Review Course
            </h3>
            
            {/* Star Rating */}
            <div className="mb-4">
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Rating
              </label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 ${
                      star <= rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    <StarSolidIcon className="h-6 w-6" />
                  </button>
                ))}
              </div>
            </div>
            
            {/* Review Text */}
            <div className="mb-6">
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Review (Optional)
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Share your thoughts about this course..."
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className={`flex-1 px-4 py-2 border rounded-lg font-medium ${
                  isDarkMode
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={rating === 0}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseProgress;