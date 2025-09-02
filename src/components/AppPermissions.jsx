import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const AppPermissions = ({ appId, appTitle }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [permissions, setPermissions] = useState([]);
  const [activePermissions, setActivePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [submittingMessage, setSubmittingMessage] = useState(false);

  // Form state for new permission request
  const [formData, setFormData] = useState({
    permissionType: 'personal',
    requestReason: '',
    companyName: '',
    companyWebsite: '',
    useCase: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPermissions();
      fetchActivePermissions();
    }
  }, [user, appId]);

  const fetchPermissions = async () => {
    try {
      const response = await fetch('/api/permissions/my-requests', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setPermissions(data.requests);
      } else {
        setError(data.error || 'Failed to fetch permissions');
      }
    } catch (err) {
      setError('Failed to fetch permissions');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivePermissions = async () => {
    try {
      const response = await fetch('/api/permissions/active', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setActivePermissions(data.permissions);
      }
    } catch (err) {
      console.error('Failed to fetch active permissions:', err);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`/api/permissions/request/${appId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (response.ok) {
        setShowRequestForm(false);
        setFormData({
          permissionType: 'personal',
          requestReason: '',
          companyName: '',
          companyWebsite: '',
          useCase: ''
        });
        fetchPermissions();
      } else {
        setError(data.error || 'Failed to submit request');
      }
    } catch (err) {
      setError('Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async (permissionId) => {
    if (!newMessage.trim()) return;

    setSubmittingMessage(true);
    try {
      const response = await fetch(`/api/permissions/${permissionId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ message: newMessage })
      });

      const data = await response.json();
      if (response.ok) {
        setNewMessage('');
        // Update the permission with new messages
        setPermissions(prev => prev.map(p => 
          p._id === permissionId 
            ? { ...p, messages: data.messages }
            : p
        ));
        if (selectedPermission && selectedPermission._id === permissionId) {
          setSelectedPermission({ ...selectedPermission, messages: data.messages });
        }
      } else {
        setError(data.error || 'Failed to send message');
      }
    } catch (err) {
      setError('Failed to send message');
    } finally {
      setSubmittingMessage(false);
    }
  };

  const handleGenerateDownloadLink = async (permissionId) => {
    try {
      const response = await fetch(`/api/permissions/${permissionId}/download-link`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        window.open(data.downloadUrl, '_blank');
      } else {
        setError(data.error || 'Failed to generate download link');
      }
    } catch (err) {
      setError('Failed to generate download link');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
      case 'approved':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'revoked':
        return <ExclamationTriangleIcon className="w-5 h-5 text-orange-500" />;
      default:
        return <ShieldCheckIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'revoked':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const appPermissions = permissions.filter(p => p.app._id === appId);
  const hasActivePermission = activePermissions.some(p => p.app._id === appId);
  const hasPendingRequest = appPermissions.some(p => p.status === 'pending');

  return (
    <div className="space-y-6">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
        >
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </motion.div>
      )}

      {/* Active Permissions */}
      {hasActivePermission && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6`}
        >
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircleIcon className="w-6 h-6 text-green-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Active Permission
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            You have active permission to use {appTitle}. You can download the app or generate new download links.
          </p>
          <button
            onClick={() => {
              const activePermission = activePermissions.find(p => p.app._id === appId);
              if (activePermission) {
                handleGenerateDownloadLink(activePermission._id);
              }
            }}
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
            Generate Download Link
          </button>
        </motion.div>
      )}

      {/* Request Permission Button */}
      {!hasActivePermission && !hasPendingRequest && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6`}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Request Permission
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            To use {appTitle}, you need to request permission. Please provide details about your intended use.
          </p>
          <button
            onClick={() => setShowRequestForm(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Request Permission
          </button>
        </motion.div>
      )}

      {/* Permission Request Form */}
      <AnimatePresence>
        {showRequestForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6`}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Request Permission for {appTitle}
            </h3>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Permission Type
                </label>
                <select
                  value={formData.permissionType}
                  onChange={(e) => setFormData({ ...formData, permissionType: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="personal">Personal Use</option>
                  <option value="commercial">Commercial Use</option>
                  <option value="educational">Educational Use</option>
                  <option value="research">Research Use</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Request Reason *
                </label>
                <textarea
                  value={formData.requestReason}
                  onChange={(e) => setFormData({ ...formData, requestReason: e.target.value })}
                  required
                  rows={3}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Please explain why you need access to this app..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Use Case *
                </label>
                <textarea
                  value={formData.useCase}
                  onChange={(e) => setFormData({ ...formData, useCase: e.target.value })}
                  required
                  rows={3}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Describe how you plan to use this app..."
                />
              </div>

              {formData.permissionType === 'commercial' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Your company name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Company Website
                    </label>
                    <input
                      type="url"
                      value={formData.companyWebsite}
                      onChange={(e) => setFormData({ ...formData, companyWebsite: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="https://yourcompany.com"
                    />
                  </div>
                </>
              )}

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Permission Requests List */}
      {appPermissions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Your Permission Requests
          </h3>
          {appPermissions.map((permission) => (
            <motion.div
              key={permission._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(permission.status)}
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {permission.permissionType.charAt(0).toUpperCase() + permission.permissionType.slice(1)} Use
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Requested {formatDate(permission.createdAt)}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(permission.status)}`}>
                  {permission.status.charAt(0).toUpperCase() + permission.status.slice(1)}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Reason:</strong> {permission.requestReason}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Use Case:</strong> {permission.useCase}
                </p>
                {permission.companyName && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <strong>Company:</strong> {permission.companyName}
                  </p>
                )}
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedPermission(permission)}
                  className="inline-flex items-center px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <EyeIcon className="w-4 h-4 mr-1" />
                  View Details
                </button>
                {permission.status === 'approved' && (
                  <button
                    onClick={() => handleGenerateDownloadLink(permission._id)}
                    className="inline-flex items-center px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                  >
                    <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                    Download
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Permission Details Modal */}
      <AnimatePresence>
        {selectedPermission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedPermission(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Permission Details
                  </h3>
                  <button
                    onClick={() => setSelectedPermission(null)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XCircleIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(selectedPermission.status)}
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedPermission.status)}`}>
                      {selectedPermission.status.charAt(0).toUpperCase() + selectedPermission.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Permission Type
                      </label>
                      <p className="text-gray-900 dark:text-white">
                        {selectedPermission.permissionType.charAt(0).toUpperCase() + selectedPermission.permissionType.slice(1)}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Requested Date
                      </label>
                      <p className="text-gray-900 dark:text-white">
                        {formatDate(selectedPermission.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Request Reason
                    </label>
                    <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      {selectedPermission.requestReason}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Use Case
                    </label>
                    <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      {selectedPermission.useCase}
                    </p>
                  </div>

                  {selectedPermission.adminNotes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Admin Notes
                      </label>
                      <p className="text-gray-900 dark:text-white bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                        {selectedPermission.adminNotes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Messages */}
                {selectedPermission.messages && selectedPermission.messages.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                      Messages
                    </h4>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {selectedPermission.messages.map((message, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded-lg ${
                            message.isAdmin
                              ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                              : 'bg-gray-50 dark:bg-gray-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {message.isAdmin ? 'Admin' : 'You'}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(message.timestamp)}
                            </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300">{message.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Message */}
                {selectedPermission.status === 'pending' && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                      Add Message
                    </h4>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(selectedPermission._id);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleSendMessage(selectedPermission._id)}
                        disabled={submittingMessage || !newMessage.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors"
                      >
                        <ChatBubbleLeftRightIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AppPermissions;