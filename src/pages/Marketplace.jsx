import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ShoppingCart, 
  Star, 
  Download, 
  Eye, 
  Heart, 
  Filter, 
  Search,
  Smartphone, 
  Globe, 
  Gamepad2, 
  Briefcase, 
  GraduationCap, 
  Shield,
  DollarSign,
  MessageCircle,
  ExternalLink,
  CheckCircle,
  Clock,
  Users,
  Zap,
  TrendingUp,
  Award,
  Mail,
  Phone
} from 'lucide-react';

const Marketplace = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const categories = [
    { id: 'all', name: 'All Apps', icon: Filter },
    { id: 'mobile', name: 'Mobile Apps', icon: Smartphone },
    { id: 'web', name: 'Web Apps', icon: Globe },
    { id: 'games', name: 'Games', icon: Gamepad2 },
    { id: 'business', name: 'Business', icon: Briefcase },
    { id: 'education', name: 'Education', icon: GraduationCap },
    { id: 'security', name: 'Security', icon: Shield },
  ];

  const sortOptions = [
    { id: 'featured', name: 'Featured' },
    { id: 'price-low', name: 'Price: Low to High' },
    { id: 'price-high', name: 'Price: High to Low' },
    { id: 'rating', name: 'Highest Rated' },
    { id: 'downloads', name: 'Most Downloaded' },
    { id: 'newest', name: 'Newest' },
  ];

  const apps = [
    {
      id: 1,
      category: 'mobile',
      title: 'TaskMaster Pro',
      description: 'Advanced task management app with AI scheduling, team collaboration, and productivity analytics.',
      price: 49.99,
      originalPrice: 79.99,
      rating: 4.9,
      downloads: '10K+',
      reviews: 1250,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: true,
      tags: ['Productivity', 'AI', 'Team Collaboration'],
      platforms: ['iOS', 'Android'],
      lastUpdated: '2024-01-15',
      developer: 'TechCraft Studios',
      features: [
        'AI-powered task scheduling',
        'Real-time team collaboration',
        'Advanced analytics dashboard',
        'Cross-platform synchronization',
        'Offline mode support'
      ],
      screenshots: 4,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 2,
      category: 'mobile',
      title: 'CryptoTracker Elite',
      description: 'Professional cryptocurrency portfolio tracker with advanced charting and trading signals.',
      price: 29.99,
      originalPrice: null,
      rating: 4.8,
      downloads: '25K+',
      reviews: 2100,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: true,
      tags: ['Finance', 'Crypto', 'Trading'],
      platforms: ['iOS', 'Android', 'Web'],
      lastUpdated: '2024-01-20',
      developer: 'CryptoTech Solutions',
      features: [
        'Real-time price tracking',
        'Advanced charting tools',
        'Portfolio analytics',
        'Trading signals',
        'News integration'
      ],
      screenshots: 6,
      color: 'from-yellow-500 to-orange-500'
    },
    {
      id: 3,
      category: 'web',
      title: 'E-Commerce Builder',
      description: 'Complete e-commerce solution with drag-and-drop builder, payment processing, and inventory management.',
      price: 199.99,
      originalPrice: 299.99,
      rating: 4.7,
      downloads: '5K+',
      reviews: 850,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: false,
      tags: ['E-commerce', 'Website Builder', 'Business'],
      platforms: ['Web', 'SaaS'],
      lastUpdated: '2024-01-10',
      developer: 'WebCraft Pro',
      features: [
        'Drag-and-drop builder',
        'Payment gateway integration',
        'Inventory management',
        'SEO optimization',
        'Mobile responsive'
      ],
      screenshots: 8,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 4,
      category: 'games',
      title: 'Puzzle Quest Adventures',
      description: 'Engaging puzzle game with 500+ levels, multiplayer challenges, and stunning graphics.',
      price: 9.99,
      originalPrice: 14.99,
      rating: 4.6,
      downloads: '50K+',
      reviews: 3200,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: false,
      tags: ['Puzzle', 'Adventure', 'Multiplayer'],
      platforms: ['iOS', 'Android'],
      lastUpdated: '2024-01-18',
      developer: 'GameStudio Plus',
      features: [
        '500+ unique levels',
        'Multiplayer challenges',
        'Daily rewards',
        'Leaderboards',
        'Offline gameplay'
      ],
      screenshots: 5,
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 5,
      category: 'business',
      title: 'Invoice Manager Pro',
      description: 'Professional invoicing and billing software for small businesses and freelancers.',
      price: 39.99,
      originalPrice: null,
      rating: 4.8,
      downloads: '8K+',
      reviews: 920,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: true,
      tags: ['Business', 'Invoicing', 'Finance'],
      platforms: ['Web', 'Desktop'],
      lastUpdated: '2024-01-12',
      developer: 'BizTools Inc',
      features: [
        'Professional invoice templates',
        'Automated billing',
        'Payment tracking',
        'Tax calculations',
        'Client management'
      ],
      screenshots: 6,
      color: 'from-indigo-500 to-purple-500'
    },
    {
      id: 6,
      category: 'education',
      title: 'Learn Code Interactive',
      description: 'Interactive coding learning platform with hands-on exercises and real-time feedback.',
      price: 79.99,
      originalPrice: 99.99,
      rating: 4.9,
      downloads: '15K+',
      reviews: 1800,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: true,
      tags: ['Education', 'Programming', 'Interactive'],
      platforms: ['Web', 'Mobile'],
      lastUpdated: '2024-01-22',
      developer: 'EduTech Solutions',
      features: [
        'Interactive coding exercises',
        'Real-time feedback',
        'Progress tracking',
        'Multiple programming languages',
        'Certificate generation'
      ],
      screenshots: 7,
      color: 'from-teal-500 to-green-500'
    },
    {
      id: 7,
      category: 'security',
      title: 'SecureVault Password Manager',
      description: 'Advanced password manager with military-grade encryption and biometric authentication.',
      price: 24.99,
      originalPrice: 34.99,
      rating: 4.9,
      downloads: '20K+',
      reviews: 2500,
      image: '/api/placeholder/300/200',
      status: 'available',
      featured: false,
      tags: ['Security', 'Password Manager', 'Encryption'],
      platforms: ['iOS', 'Android', 'Desktop'],
      lastUpdated: '2024-01-25',
      developer: 'SecureTech Labs',
      features: [
        'Military-grade encryption',
        'Biometric authentication',
        'Secure password generation',
        'Cross-platform sync',
        'Dark web monitoring'
      ],
      screenshots: 5,
      color: 'from-red-500 to-orange-500'
    },
    {
      id: 8,
      category: 'mobile',
      title: 'FitTracker Premium',
      description: 'Comprehensive fitness tracking app with workout plans, nutrition tracking, and social features.',
      price: 19.99,
      originalPrice: null,
      rating: 4.7,
      downloads: '30K+',
      reviews: 2800,
      image: '/api/placeholder/300/200',
      status: 'sold',
      featured: false,
      tags: ['Fitness', 'Health', 'Social'],
      platforms: ['iOS', 'Android'],
      lastUpdated: '2024-01-08',
      developer: 'HealthTech Studios',
      features: [
        'Custom workout plans',
        'Nutrition tracking',
        'Social challenges',
        'Progress analytics',
        'Wearable integration'
      ],
      screenshots: 6,
      color: 'from-pink-500 to-red-500'
    },
  ];

  const filteredApps = apps.filter(app => {
    const matchesCategory = selectedCategory === 'all' || app.category === selectedCategory;
    const matchesSearch = app.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const sortedApps = [...filteredApps].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'downloads':
        return parseInt(b.downloads.replace(/\D/g, '')) - parseInt(a.downloads.replace(/\D/g, ''));
      case 'newest':
        return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      case 'featured':
      default:
        return b.featured - a.featured;
    }
  });

  const stats = [
    { icon: Smartphone, number: '50+', label: 'Apps Available' },
    { icon: Users, number: '100K+', label: 'Happy Customers' },
    { icon: Download, number: '500K+', label: 'Total Downloads' },
    { icon: Star, number: '4.8', label: 'Average Rating' },
  ];

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-purple-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              App <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Marketplace</span>
            </h1>
            <p className="text-xl text-purple-100 mb-8 max-w-3xl mx-auto">
              Discover and purchase premium mobile apps, web applications, and digital tools 
              crafted with cutting-edge technology and innovative design.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-purple-200">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <span>Quality guaranteed</span>
              <span>•</span>
              <span>Instant download</span>
              <span>•</span>
              <span>Lifetime support</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                  <div className="text-gray-600">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Marketplace Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Filters */}
          <div className="mb-12">
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto mb-8">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search apps, categories, or features..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <motion.button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                      selectedCategory === category.id
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{category.name}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Sort Options */}
            <div className="flex justify-center">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Apps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {sortedApps.map((app, index) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden card-hover ${
                  app.status === 'sold' ? 'opacity-75' : ''
                }`}
              >
                {/* App Image */}
                <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${app.color} opacity-20`} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-20 h-20 bg-gradient-to-r ${app.color} rounded-2xl flex items-center justify-center`}>
                      <Smartphone className="h-10 w-10 text-white" />
                    </div>
                  </div>
                  
                  {/* Status Badges */}
                  <div className="absolute top-4 left-4 flex flex-col space-y-2">
                    {app.featured && (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold flex items-center space-x-1">
                        <Star className="h-3 w-3 fill-current" />
                        <span>Featured</span>
                      </span>
                    )}
                    {app.originalPrice && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                        Sale
                      </span>
                    )}
                  </div>

                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      app.status === 'available' ? 'bg-green-100 text-green-800' :
                      app.status === 'sold' ? 'bg-gray-100 text-gray-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {app.status === 'available' ? 'Available' :
                       app.status === 'sold' ? 'Sold Out' : app.status}
                    </span>
                  </div>

                  {/* Hover Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center space-x-4"
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors"
                    >
                      <Eye className="h-5 w-5" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors"
                    >
                      <Heart className="h-5 w-5" />
                    </motion.button>
                  </motion.div>
                </div>

                {/* App Content */}
                <div className="p-6">
                  {/* Title & Developer */}
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-purple-600 transition-colors">
                      {app.title}
                    </h3>
                    <p className="text-sm text-gray-500">{app.developer}</p>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-2">{app.description}</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {app.tags.slice(0, 2).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                    {app.tags.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{app.tags.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Platforms */}
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-xs text-gray-500">Available on:</span>
                    {app.platforms.map((platform, idx) => (
                      <span key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {platform}
                      </span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-semibold">{app.rating}</span>
                      <span>({app.reviews})</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Download className="h-4 w-4" />
                      <span>{app.downloads}</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-900">${app.price}</span>
                      {app.originalPrice && (
                        <span className="text-lg text-gray-500 line-through">${app.originalPrice}</span>
                      )}
                    </div>
                    {app.originalPrice && (
                      <span className="text-sm font-semibold text-red-600">
                        {Math.round((1 - app.price / app.originalPrice) * 100)}% OFF
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {app.status === 'available' ? (
                      <>
                        <Link
                          to="/contact"
                          className={`w-full bg-gradient-to-r ${app.color} text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:scale-105 transition-all duration-300`}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>Buy Now</span>
                        </Link>
                        <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-300 flex items-center justify-center space-x-2">
                          <MessageCircle className="h-4 w-4" />
                          <span>Contact Seller</span>
                        </button>
                      </>
                    ) : (
                      <button
                        disabled
                        className="w-full bg-gray-300 text-gray-500 px-4 py-3 rounded-lg font-semibold cursor-not-allowed"
                      >
                        Sold Out
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* No Results */}
          {sortedApps.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No apps found</h3>
              <p className="text-gray-600">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Have a Custom App Idea?
            </h2>
            <p className="text-xl text-purple-100 mb-8">
              Can't find what you're looking for? I create custom mobile and web applications 
              tailored to your specific needs and requirements.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-white text-purple-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <Mail className="h-5 w-5" />
                <span>Request Custom App</span>
              </Link>
              <Link
                to="/services"
                className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-purple-600 transition-all duration-300 transform hover:scale-105"
              >
                View Services
              </Link>
            </div>
            
            {/* Contact Info */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-purple-100">
              <div className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>hello@example.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-5 w-5" />
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Marketplace;