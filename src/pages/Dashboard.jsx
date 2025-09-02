import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AcademicCapIcon,
  ClockIcon,
  TrophyIcon,
  FireIcon,
  BookOpenIcon,
  StarIcon,
  ChartBarIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import CourseProgress from '../components/CourseProgress';

const Dashboard = () => {
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch user stats and courses in parallel
      const [statsResponse, coursesResponse] = await Promise.all([
        fetch('/api/progress/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/progress/my-courses', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json();
        setCourses(coursesData.courses);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'enrolled':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
          isDarkMode ? 'border-blue-400' : 'border-blue-600'
        }`}></div>
      </div>
    );
  }

  if (selectedCourse) {
    return (
      <div className={`min-h-screen py-8 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <button
              onClick={() => setSelectedCourse(null)}
              className={`flex items-center text-sm font-medium ${
                isDarkMode 
                  ? 'text-blue-400 hover:text-blue-300' 
                  : 'text-blue-600 hover:text-blue-500'
              }`}
            >
              ← Back to Dashboard
            </button>
            <h1 className={`text-3xl font-bold mt-2 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {selectedCourse.course.title}
            </h1>
          </div>
          
          <CourseProgress 
            courseId={selectedCourse.course._id} 
            onProgressUpdate={fetchDashboardData}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-8 ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Welcome back, {user?.name}!
          </h1>
          <p className={`mt-2 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Continue your learning journey
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', name: 'Overview', icon: ChartBarIcon },
                { id: 'courses', name: 'My Courses', icon: BookOpenIcon },
                { id: 'achievements', name: 'Achievements', icon: TrophyIcon }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? isDarkMode
                          ? 'border-blue-400 text-blue-400'
                          : 'border-blue-500 text-blue-600'
                        : isDarkMode
                        ? 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  className={`p-6 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-white border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <AcademicCapIcon className="h-8 w-8 text-blue-500" />
                    </div>
                    <div className="ml-4">
                      <p className={`text-2xl font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {stats.totalCourses}
                      </p>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Total Courses
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className={`p-6 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-white border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ClockIcon className="h-8 w-8 text-green-500" />
                    </div>
                    <div className="ml-4">
                      <p className={`text-2xl font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {formatTime(stats.totalTimeSpent)}
                      </p>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Time Spent
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className={`p-6 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-white border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <FireIcon className="h-8 w-8 text-orange-500" />
                    </div>
                    <div className="ml-4">
                      <p className={`text-2xl font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {stats.currentStreak}
                      </p>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Day Streak
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className={`p-6 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-white border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <TrophyIcon className="h-8 w-8 text-yellow-500" />
                    </div>
                    <div className="ml-4">
                      <p className={`text-2xl font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {stats.completedCourses}
                      </p>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Completed
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Recent Activity */}
            {stats?.recentActivity && stats.recentActivity.length > 0 && (
              <div className={`p-6 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}>
                <h3 className={`text-xl font-semibold mb-4 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Recent Activity
                </h3>
                <div className="space-y-3">
                  {stats.recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className={`font-medium ${
                          isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          {activity.courseTitle}
                        </p>
                        <p className={`text-sm ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {new Date(activity.lastActivity).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className={`px-2 py-1 rounded text-xs font-medium ${
                          getStatusColor(activity.status)
                        }`}>
                          {activity.status.replace('_', ' ').toUpperCase()}
                        </div>
                        <div className={`text-sm font-medium ${
                          isDarkMode ? 'text-blue-400' : 'text-blue-600'
                        }`}>
                          {activity.progress}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            {courses.length === 0 ? (
              <div className={`text-center py-12 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <AcademicCapIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium mb-2">No courses enrolled yet</h3>
                <p>Start learning by enrolling in your first course!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((courseProgress) => (
                  <motion.div
                    key={courseProgress._id}
                    className={`p-6 rounded-lg border cursor-pointer ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' 
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedCourse(courseProgress)}
                  >
                    {courseProgress.course.thumbnail && (
                      <img
                        src={courseProgress.course.thumbnail}
                        alt={courseProgress.course.title}
                        className="w-full h-32 object-cover rounded-lg mb-4"
                      />
                    )}
                    
                    <h3 className={`text-lg font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {courseProgress.course.title}
                    </h3>
                    
                    <p className={`text-sm mb-4 line-clamp-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      {courseProgress.course.description}
                    </p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        getStatusColor(courseProgress.status)
                      }`}>
                        {courseProgress.status.replace('_', ' ').toUpperCase()}
                      </span>
                      
                      <span className={`text-sm font-medium ${
                        isDarkMode ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {Math.round(courseProgress.completionPercentage)}% Complete
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className={`w-full bg-gray-200 rounded-full h-2 ${
                      isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                    }`}>
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${courseProgress.completionPercentage}%` }}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between mt-3 text-sm">
                      <span className={`flex items-center ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        <ClockIcon className="h-4 w-4 mr-1" />
                        {formatTime(courseProgress.totalTimeSpent)}
                      </span>
                      
                      {courseProgress.rating && (
                        <span className={`flex items-center ${
                          isDarkMode ? 'text-yellow-400' : 'text-yellow-500'
                        }`}>
                          <StarIcon className="h-4 w-4 mr-1 fill-current" />
                          {courseProgress.rating}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <div className="space-y-6">
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Completion Achievement */}
                <motion.div
                  className={`p-6 rounded-lg border ${
                    stats.completedCourses > 0
                      ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 dark:from-yellow-900/20 dark:to-yellow-800/20 dark:border-yellow-700'
                      : isDarkMode
                      ? 'bg-gray-800 border-gray-700'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-center">
                    <TrophyIcon className={`h-12 w-12 mx-auto mb-3 ${
                      stats.completedCourses > 0 ? 'text-yellow-500' : 'text-gray-400'
                    }`} />
                    <h3 className={`text-lg font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Course Completer
                    </h3>
                    <p className={`text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      Complete your first course
                    </p>
                    <div className={`mt-3 text-lg font-bold ${
                      stats.completedCourses > 0 ? 'text-yellow-600' : 'text-gray-400'
                    }`}>
                      {stats.completedCourses > 0 ? '✓ Unlocked!' : 'Locked'}
                    </div>
                  </div>
                </motion.div>

                {/* Streak Achievement */}
                <motion.div
                  className={`p-6 rounded-lg border ${
                    stats.longestStreak >= 7
                      ? 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 dark:from-orange-900/20 dark:to-orange-800/20 dark:border-orange-700'
                      : isDarkMode
                      ? 'bg-gray-800 border-gray-700'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-center">
                    <FireIcon className={`h-12 w-12 mx-auto mb-3 ${
                      stats.longestStreak >= 7 ? 'text-orange-500' : 'text-gray-400'
                    }`} />
                    <h3 className={`text-lg font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Week Warrior
                    </h3>
                    <p className={`text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      Maintain a 7-day learning streak
                    </p>
                    <div className={`mt-3 text-lg font-bold ${
                      stats.longestStreak >= 7 ? 'text-orange-600' : 'text-gray-400'
                    }`}>
                      {stats.longestStreak >= 7 ? '✓ Unlocked!' : `${stats.longestStreak}/7 days`}
                    </div>
                  </div>
                </motion.div>

                {/* Certificate Achievement */}
                <motion.div
                  className={`p-6 rounded-lg border ${
                    stats.certificatesEarned > 0
                      ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 dark:from-blue-900/20 dark:to-blue-800/20 dark:border-blue-700'
                      : isDarkMode
                      ? 'bg-gray-800 border-gray-700'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-center">
                    <AcademicCapIcon className={`h-12 w-12 mx-auto mb-3 ${
                      stats.certificatesEarned > 0 ? 'text-blue-500' : 'text-gray-400'
                    }`} />
                    <h3 className={`text-lg font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Certified Learner
                    </h3>
                    <p className={`text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      Earn your first certificate
                    </p>
                    <div className={`mt-3 text-lg font-bold ${
                      stats.certificatesEarned > 0 ? 'text-blue-600' : 'text-gray-400'
                    }`}>
                      {stats.certificatesEarned > 0 ? '✓ Unlocked!' : 'Locked'}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;