const express = require('express');
const axios = require('axios');
const User = require('../models/User');
const App = require('../models/App');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware to authenticate user
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid or inactive user' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Middleware to check if user has GitHub integration
const requireGitHub = (req, res, next) => {
  if (!req.user.githubId || !req.user.githubAccessToken) {
    return res.status(400).json({ 
      message: 'GitHub account not linked. Please connect your GitHub account first.' 
    });
  }
  next();
};

// @route   GET /api/github/repos
// @desc    Get user's GitHub repositories
// @access  Private
router.get('/repos', authenticateToken, requireGitHub, async (req, res) => {
  try {
    const { page = 1, per_page = 30, sort = 'updated', type = 'owner' } = req.query;
    
    const response = await axios.get('https://api.github.com/user/repos', {
      headers: {
        'Authorization': `token ${req.user.githubAccessToken}`,
        'Accept': 'application/vnd.github.v3+json'
      },
      params: {
        page,
        per_page,
        sort,
        type,
        visibility: 'public'
      }
    });

    const repos = response.data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      html_url: repo.html_url,
      clone_url: repo.clone_url,
      language: repo.language,
      stargazers_count: repo.stargazers_count,
      forks_count: repo.forks_count,
      updated_at: repo.updated_at,
      created_at: repo.created_at,
      default_branch: repo.default_branch,
      topics: repo.topics || []
    }));

    res.json({
      repos,
      total_count: response.headers['x-ratelimit-remaining'] || 0
    });
  } catch (error) {
    console.error('GitHub repos fetch error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        message: 'GitHub token expired. Please reconnect your GitHub account.' 
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to fetch repositories from GitHub' 
    });
  }
});

// @route   GET /api/github/repo/:owner/:repo
// @desc    Get specific repository details
// @access  Private
router.get('/repo/:owner/:repo', authenticateToken, requireGitHub, async (req, res) => {
  try {
    const { owner, repo } = req.params;
    
    const [repoResponse, readmeResponse] = await Promise.allSettled([
      axios.get(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: {
          'Authorization': `token ${req.user.githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }),
      axios.get(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: {
          'Authorization': `token ${req.user.githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      })
    ]);

    if (repoResponse.status === 'rejected') {
      return res.status(404).json({ message: 'Repository not found' });
    }

    const repoData = repoResponse.value.data;
    let readmeContent = null;

    if (readmeResponse.status === 'fulfilled') {
      // Decode base64 README content
      readmeContent = Buffer.from(readmeResponse.value.data.content, 'base64').toString('utf8');
    }

    const repositoryDetails = {
      id: repoData.id,
      name: repoData.name,
      full_name: repoData.full_name,
      description: repoData.description,
      html_url: repoData.html_url,
      clone_url: repoData.clone_url,
      language: repoData.language,
      languages_url: repoData.languages_url,
      stargazers_count: repoData.stargazers_count,
      forks_count: repoData.forks_count,
      watchers_count: repoData.watchers_count,
      size: repoData.size,
      default_branch: repoData.default_branch,
      topics: repoData.topics || [],
      license: repoData.license,
      created_at: repoData.created_at,
      updated_at: repoData.updated_at,
      pushed_at: repoData.pushed_at,
      readme: readmeContent
    };

    res.json(repositoryDetails);
  } catch (error) {
    console.error('GitHub repo details fetch error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        message: 'GitHub token expired. Please reconnect your GitHub account.' 
      });
    }
    
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'Repository not found' });
    }
    
    res.status(500).json({ 
      message: 'Failed to fetch repository details from GitHub' 
    });
  }
});

// @route   GET /api/github/repo/:owner/:repo/languages
// @desc    Get repository programming languages
// @access  Private
router.get('/repo/:owner/:repo/languages', authenticateToken, requireGitHub, async (req, res) => {
  try {
    const { owner, repo } = req.params;
    
    const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/languages`, {
      headers: {
        'Authorization': `token ${req.user.githubAccessToken}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('GitHub languages fetch error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        message: 'GitHub token expired. Please reconnect your GitHub account.' 
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to fetch repository languages from GitHub' 
    });
  }
});

// @route   POST /api/github/link-app
// @desc    Link GitHub repository to an app
// @access  Private
router.post('/link-app', authenticateToken, requireGitHub, async (req, res) => {
  try {
    const { appId, repoOwner, repoName, branch = 'main' } = req.body;

    if (!appId || !repoOwner || !repoName) {
      return res.status(400).json({ 
        message: 'App ID, repository owner, and repository name are required' 
      });
    }

    // Find the app and verify ownership
    const app = await App.findById(appId);
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    if (app.developer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only link repositories to your own apps' });
    }

    // Verify repository exists and user has access
    try {
      await axios.get(`https://api.github.com/repos/${repoOwner}/${repoName}`, {
        headers: {
          'Authorization': `token ${req.user.githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
    } catch (error) {
      if (error.response?.status === 404) {
        return res.status(404).json({ message: 'Repository not found or access denied' });
      }
      throw error;
    }

    // Update app with GitHub repository information
    app.githubRepo = {
      owner: repoOwner,
      name: repoName,
      url: `https://github.com/${repoOwner}/${repoName}`,
      branch
    };

    // Set source code URL if not already set
    if (!app.sourceCodeUrl) {
      app.sourceCodeUrl = `https://github.com/${repoOwner}/${repoName}`;
    }

    await app.save();

    res.json({
      message: 'Repository linked successfully',
      app: {
        id: app._id,
        title: app.title,
        githubRepo: app.githubRepo,
        sourceCodeUrl: app.sourceCodeUrl
      }
    });
  } catch (error) {
    console.error('GitHub app linking error:', error);
    res.status(500).json({ 
      message: 'Failed to link repository to app' 
    });
  }
});

// @route   DELETE /api/github/unlink-app/:appId
// @desc    Unlink GitHub repository from an app
// @access  Private
router.delete('/unlink-app/:appId', authenticateToken, async (req, res) => {
  try {
    const { appId } = req.params;

    // Find the app and verify ownership
    const app = await App.findById(appId);
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    if (app.developer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only unlink repositories from your own apps' });
    }

    // Remove GitHub repository information
    app.githubRepo = undefined;
    
    // Only remove sourceCodeUrl if it matches the GitHub URL
    if (app.sourceCodeUrl && app.githubRepo && 
        app.sourceCodeUrl.includes(`github.com/${app.githubRepo.owner}/${app.githubRepo.name}`)) {
      app.sourceCodeUrl = undefined;
    }

    await app.save();

    res.json({
      message: 'Repository unlinked successfully',
      app: {
        id: app._id,
        title: app.title
      }
    });
  } catch (error) {
    console.error('GitHub app unlinking error:', error);
    res.status(500).json({ 
      message: 'Failed to unlink repository from app' 
    });
  }
});

// @route   GET /api/github/user
// @desc    Get GitHub user profile
// @access  Private
router.get('/user', authenticateToken, requireGitHub, async (req, res) => {
  try {
    const response = await axios.get('https://api.github.com/user', {
      headers: {
        'Authorization': `token ${req.user.githubAccessToken}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    const githubUser = {
      id: response.data.id,
      login: response.data.login,
      name: response.data.name,
      avatar_url: response.data.avatar_url,
      bio: response.data.bio,
      blog: response.data.blog,
      location: response.data.location,
      email: response.data.email,
      public_repos: response.data.public_repos,
      followers: response.data.followers,
      following: response.data.following,
      created_at: response.data.created_at,
      updated_at: response.data.updated_at
    };

    res.json(githubUser);
  } catch (error) {
    console.error('GitHub user fetch error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        message: 'GitHub token expired. Please reconnect your GitHub account.' 
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to fetch GitHub user profile' 
    });
  }
});

module.exports = router;