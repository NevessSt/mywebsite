import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Github, ExternalLink, Link, Unlink, Star, GitFork, Eye, Calendar, Code, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const GitHubIntegration = () => {
  const { user, isAuthenticated } = useAuth();
  const [repositories, setRepositories] = useState([]);
  const [userApps, setUserApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [selectedApp, setSelectedApp] = useState('');
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [githubUser, setGithubUser] = useState(null);

  useEffect(() => {
    if (isAuthenticated && user?.githubId) {
      fetchGitHubData();
      fetchUserApps();
    }
  }, [isAuthenticated, user]);

  const fetchGitHubData = async () => {
    setLoading(true);
    try {
      const [reposResponse, userResponse] = await Promise.all([
        axios.get('/api/github/repos', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }),
        axios.get('/api/github/user', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
      ]);
      
      setRepositories(reposResponse.data.repos);
      setGithubUser(userResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch GitHub data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserApps = async () => {
    try {
      const response = await axios.get('/api/apps/my-apps', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUserApps(response.data.apps || []);
    } catch (err) {
      console.error('Failed to fetch user apps:', err);
    }
  };

  const handleLinkRepository = async () => {
    if (!selectedRepo || !selectedApp) {
      setError('Please select both a repository and an app');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/github/link-app', {
        appId: selectedApp,
        repoOwner: selectedRepo.full_name.split('/')[0],
        repoName: selectedRepo.full_name.split('/')[1]
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setSuccess('Repository linked successfully!');
      setShowLinkModal(false);
      setSelectedRepo(null);
      setSelectedApp('');
      fetchUserApps(); // Refresh apps to show updated GitHub links
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to link repository');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlinkRepository = async (appId) => {
    try {
      setLoading(true);
      await axios.delete(`/api/github/unlink-app/${appId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setSuccess('Repository unlinked successfully!');
      fetchUserApps(); // Refresh apps
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unlink repository');
    } finally {
      setLoading(false);
    }
  };

  const connectGitHub = () => {
    window.location.href = '/api/auth/github';
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Authentication Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Please log in to access GitHub integration.
          </p>
        </div>
      </div>
    );
  }

  if (!user?.githubId) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <Github className="mx-auto h-16 w-16 text-gray-400 mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Connect Your GitHub Account
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
              Link your GitHub account to automatically sync your repositories, 
              showcase your projects, and streamline app submissions.
            </p>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Benefits of GitHub Integration
              </h2>
              <div className="grid md:grid-cols-2 gap-6 text-left">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Repository Linking</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Connect your apps directly to GitHub repositories
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Automatic Updates</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Keep app information synced with repository changes
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Developer Profile</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Showcase your GitHub profile and contributions
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Source Code Access</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Provide direct links to your project source code
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <motion.button
              onClick={connectGitHub}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
            >
              <Github className="h-5 w-5 mr-2" />
              Connect GitHub Account
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                GitHub Integration
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your GitHub repositories and app connections
              </p>
            </div>
            {githubUser && (
              <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <img
                  src={githubUser.avatar_url}
                  alt={githubUser.name}
                  className="h-10 w-10 rounded-full"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {githubUser.name || githubUser.login}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    @{githubUser.login}
                  </p>
                </div>
                <a
                  href={`https://github.com/${githubUser.login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <p className="text-green-700 dark:text-green-400">{success}</p>
            </div>
          </div>
        )}

        {/* Connected Apps */}
        {userApps.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Your Apps
            </h2>
            <div className="grid gap-4">
              {userApps.map((app) => (
                <div key={app._id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {app.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {app.shortDescription}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {app.githubRepo ? (
                        <div className="flex items-center space-x-3">
                          <a
                            href={app.githubRepo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <Github className="h-4 w-4 mr-1" />
                            {app.githubRepo.owner}/{app.githubRepo.name}
                          </a>
                          <button
                            onClick={() => handleUnlinkRepository(app._id)}
                            className="flex items-center text-sm text-red-600 dark:text-red-400 hover:underline"
                            disabled={loading}
                          >
                            <Unlink className="h-4 w-4 mr-1" />
                            Unlink
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedApp(app._id);
                            setShowLinkModal(true);
                          }}
                          className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <Link className="h-4 w-4 mr-1" />
                          Link Repository
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Repositories */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Your Repositories
          </h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Loading repositories...</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {repositories.map((repo) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {repo.name}
                        </h3>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                      {repo.description && (
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {repo.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        {repo.language && (
                          <div className="flex items-center">
                            <Code className="h-4 w-4 mr-1" />
                            {repo.language}
                          </div>
                        )}
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1" />
                          {repo.stargazers_count}
                        </div>
                        <div className="flex items-center">
                          <GitFork className="h-4 w-4 mr-1" />
                          {repo.forks_count}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Updated {new Date(repo.updated_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedRepo(repo);
                        setShowLinkModal(true);
                      }}
                      className="ml-4 flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Link className="h-4 w-4 mr-1" />
                      Link to App
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Link Repository Modal */}
        {showLinkModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Link Repository to App
              </h3>
              
              {selectedRepo && (
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedRepo.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedRepo.description}
                  </p>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select App
                </label>
                <select
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose an app...</option>
                  {userApps.filter(app => !app.githubRepo).map((app) => (
                    <option key={app._id} value={app._id}>
                      {app.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowLinkModal(false);
                    setSelectedRepo(null);
                    setSelectedApp('');
                  }}
                  className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLinkRepository}
                  disabled={!selectedApp || loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Linking...' : 'Link Repository'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GitHubIntegration;