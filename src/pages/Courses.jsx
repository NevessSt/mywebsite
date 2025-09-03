import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  FileText, 
  BarChart3, 
  Presentation, 
  Shield, 
  Terminal, 
  Lock, 
  Wifi, 
  Smartphone, 
  Code, 
  Globe, 
  Database,
  Clock,
  Users,
  Star,
  Play,
  CheckCircle,
  Award,
  Zap,
  X,
  CreditCard,
  Sparkles,
  Trophy,
  Target,
  ArrowRight,
  PlayCircle,
  PauseCircle,
  Volume2,
  VolumeX
} from 'lucide-react';

const Courses = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activePreview, setActivePreview] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [confetti, setConfetti] = useState([]);

  const categories = [
    { id: 'all', name: 'All Courses', icon: BookOpen },
    { id: 'office', name: 'Office Skills', icon: FileText },
    { id: 'cybersecurity', name: 'Cybersecurity', icon: Shield },
    { id: 'development', name: 'App Development', icon: Code },
  ];

  const courses = [
    // Office Skills
    {
      id: 1,
      category: 'office',
      title: 'Microsoft Word Mastery',
      description: 'Complete guide to Microsoft Word from basics to advanced features including document formatting, templates, and collaboration.',
      icon: FileText,
      duration: '8 hours',
      students: 1250,
      rating: 4.9,
      level: 'Beginner to Advanced',
      price: '$49',
      features: [
        'Document creation and formatting',
        'Advanced templates and styles',
        'Mail merge and automation',
        'Collaboration and review tools',
        'Professional document design'
      ],
      previewLessons: [
        { id: 1, title: 'Getting Started with Word', duration: '5 min', free: true },
        { id: 2, title: 'Basic Formatting Techniques', duration: '8 min', free: true },
        { id: 3, title: 'Advanced Document Styling', duration: '12 min', free: false },
        { id: 4, title: 'Professional Templates', duration: '15 min', free: false }
      ],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 2,
      category: 'office',
      title: 'Excel for Data Analysis',
      description: 'Master Excel for data analysis, financial modeling, and business intelligence with hands-on projects and real-world examples.',
      icon: BarChart3,
      duration: '12 hours',
      students: 980,
      rating: 4.8,
      level: 'Intermediate to Advanced',
      price: '$79',
      features: [
        'Advanced formulas and functions',
        'Data visualization and charts',
        'Pivot tables and data analysis',
        'Financial modeling techniques',
        'Automation with macros'
      ],
      previewLessons: [
        { id: 1, title: 'Excel Basics & Interface', duration: '6 min', free: true },
        { id: 2, title: 'Essential Formulas', duration: '10 min', free: true },
        { id: 3, title: 'Data Analysis Tools', duration: '18 min', free: false },
        { id: 4, title: 'Advanced Pivot Tables', duration: '20 min', free: false }
      ],
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 3,
      category: 'office',
      title: 'PowerPoint Presentation Design',
      description: 'Create stunning presentations that captivate your audience with professional design principles and advanced PowerPoint features.',
      icon: Presentation,
      duration: '6 hours',
      students: 750,
      rating: 4.7,
      level: 'Beginner to Intermediate',
      price: '$39',
      features: [
        'Design principles and best practices',
        'Advanced animations and transitions',
        'Interactive presentations',
        'Template creation and customization',
        'Presentation delivery techniques'
      ],
      previewLessons: [
        { id: 1, title: 'PowerPoint Fundamentals', duration: '4 min', free: true },
        { id: 2, title: 'Design Principles', duration: '7 min', free: true },
        { id: 3, title: 'Advanced Animations', duration: '14 min', free: false },
        { id: 4, title: 'Interactive Elements', duration: '16 min', free: false }
      ],
      color: 'from-purple-500 to-pink-500'
    },
    // Cybersecurity
    {
      id: 4,
      category: 'cybersecurity',
      title: 'Kali Linux for Ethical Hacking',
      description: 'Comprehensive course on ethical hacking using Kali Linux, covering penetration testing, vulnerability assessment, and security auditing.',
      icon: Terminal,
      duration: '20 hours',
      students: 650,
      rating: 4.9,
      level: 'Intermediate to Advanced',
      price: '$149',
      features: [
        'Kali Linux installation and setup',
        'Network scanning and enumeration',
        'Vulnerability assessment tools',
        'Web application security testing',
        'Reporting and documentation'
      ],
      previewLessons: [
        { id: 1, title: 'Introduction to Ethical Hacking', duration: '8 min', free: true },
        { id: 2, title: 'Setting up Kali Linux', duration: '12 min', free: true },
        { id: 3, title: 'Network Reconnaissance', duration: '25 min', free: false },
        { id: 4, title: 'Vulnerability Scanning', duration: '30 min', free: false }
      ],
      color: 'from-red-500 to-orange-500'
    },
    {
      id: 5,
      category: 'cybersecurity',
      title: 'Network Security Fundamentals',
      description: 'Learn the fundamentals of network security, including firewalls, intrusion detection, and secure network design principles.',
      icon: Wifi,
      duration: '15 hours',
      students: 420,
      rating: 4.8,
      level: 'Beginner to Intermediate',
      price: '$99',
      features: [
        'Network security concepts',
        'Firewall configuration',
        'Intrusion detection systems',
        'VPN and secure communications',
        'Security monitoring and analysis'
      ],
      previewLessons: [
        { id: 1, title: 'Network Security Basics', duration: '7 min', free: true },
        { id: 2, title: 'Understanding Threats', duration: '9 min', free: true },
        { id: 3, title: 'Firewall Implementation', duration: '22 min', free: false },
        { id: 4, title: 'Advanced Security Monitoring', duration: '28 min', free: false }
      ],
      color: 'from-indigo-500 to-purple-500'
    },
    {
      id: 6,
      category: 'cybersecurity',
      title: 'Cryptography and Data Protection',
      description: 'Deep dive into cryptography, encryption algorithms, and data protection strategies for modern cybersecurity challenges.',
      icon: Lock,
      duration: '18 hours',
      students: 380,
      rating: 4.9,
      level: 'Advanced',
      price: '$129',
      features: [
        'Symmetric and asymmetric encryption',
        'Digital signatures and certificates',
        'Hash functions and integrity',
        'Key management systems',
        'Blockchain and cryptocurrency security'
      ],
      previewLessons: [
        { id: 1, title: 'Cryptography Fundamentals', duration: '10 min', free: true },
        { id: 2, title: 'Encryption Algorithms', duration: '15 min', free: true },
        { id: 3, title: 'Digital Certificates', duration: '20 min', free: false },
        { id: 4, title: 'Advanced Cryptographic Systems', duration: '35 min', free: false }
      ],
      color: 'from-yellow-500 to-red-500'
    },
    // App Development
    {
      id: 7,
      category: 'development',
      title: 'React Native Mobile Development',
      description: 'Build cross-platform mobile apps with React Native. Learn to create iOS and Android apps with a single codebase.',
      icon: Smartphone,
      duration: '25 hours',
      students: 890,
      rating: 4.8,
      level: 'Intermediate',
      price: '$179',
      features: [
        'React Native fundamentals',
        'Navigation and state management',
        'Native device features integration',
        'API integration and data handling',
        'App store deployment'
      ],
      previewLessons: [
        { id: 1, title: 'React Native Introduction', duration: '12 min', free: true },
        { id: 2, title: 'Setting up Development Environment', duration: '18 min', free: true },
        { id: 3, title: 'Building Your First App', duration: '45 min', free: false },
        { id: 4, title: 'Advanced Navigation', duration: '38 min', free: false }
      ],
      color: 'from-blue-500 to-purple-500'
    },
    {
      id: 8,
      category: 'development',
      title: 'Full-Stack Web Development',
      description: 'Complete web development course covering frontend, backend, databases, and deployment for modern web applications.',
      icon: Globe,
      duration: '40 hours',
      students: 1100,
      rating: 4.9,
      level: 'Beginner to Advanced',
      price: '$249',
      features: [
        'HTML, CSS, and JavaScript mastery',
        'React and modern frontend frameworks',
        'Node.js and Express backend development',
        'Database design and management',
        'Cloud deployment and DevOps'
      ],
      previewLessons: [
        { id: 1, title: 'Web Development Overview', duration: '15 min', free: true },
        { id: 2, title: 'HTML & CSS Fundamentals', duration: '20 min', free: true },
        { id: 3, title: 'JavaScript Deep Dive', duration: '50 min', free: false },
        { id: 4, title: 'React Framework Mastery', duration: '60 min', free: false }
      ],
      color: 'from-green-500 to-blue-500'
    },
    {
      id: 9,
      category: 'development',
      title: 'Database Design and Management',
      description: 'Master database design, SQL, and database management systems for scalable and efficient data storage solutions.',
      icon: Database,
      duration: '16 hours',
      students: 560,
      rating: 4.7,
      level: 'Intermediate',
      price: '$119',
      features: [
        'Database design principles',
        'SQL and advanced queries',
        'NoSQL databases (MongoDB, Firebase)',
        'Database optimization and indexing',
        'Data migration and backup strategies'
      ],
      previewLessons: [
        { id: 1, title: 'Database Fundamentals', duration: '8 min', free: true },
        { id: 2, title: 'SQL Basics', duration: '14 min', free: true },
        { id: 3, title: 'Advanced Database Design', duration: '32 min', free: false },
        { id: 4, title: 'Performance Optimization', duration: '28 min', free: false }
      ],
      color: 'from-teal-500 to-green-500'
    },
  ];

  const filteredCourses = selectedCategory === 'all' 
    ? courses 
    : courses.filter(course => course.category === selectedCategory);

  const stats = [
    { icon: Users, number: '5,000+', label: 'Students Enrolled' },
    { icon: BookOpen, number: '25+', label: 'Courses Available' },
    { icon: Award, number: '4.8', label: 'Average Rating' },
    { icon: Clock, number: '200+', label: 'Hours of Content' },
  ];

  const startPreview = (courseId) => {
    setActivePreview(courseId);
    setPreviewProgress(0);
    setIsPlaying(true);
    
    // Create confetti effect
    const newConfetti = Array.from({ length: 20 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * window.innerWidth,
      y: -10,
      color: ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'][Math.floor(Math.random() * 5)],
      size: Math.random() * 8 + 4
    }));
    setConfetti(newConfetti);
    
    // Remove confetti after animation
    setTimeout(() => setConfetti([]), 3000);
    
    // Simulate progress
    const interval = setInterval(() => {
      setPreviewProgress(prev => {
        if (prev >= 50) {
          setIsPlaying(false);
          setShowPaymentModal(true);
          clearInterval(interval);
          return 50;
        }
        return prev + 2;
      });
    }, 200);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const closePreview = () => {
    setActivePreview(null);
    setPreviewProgress(0);
    setIsPlaying(false);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative overflow-hidden">
        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [-20, 20, -20],
                x: [-10, 10, -10],
                scale: [1, 1.5, 1],
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{
                duration: 4 + Math.random() * 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: Math.random() * 2
              }}
            />
          ))}
        </div>
        
        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute top-20 left-10 w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20"
          />
          <motion.div
            animate={{ 
              y: [0, 15, 0],
              rotate: [0, -5, 0]
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-40 right-20 w-12 h-12 bg-gradient-to-r from-pink-400 to-red-400 rounded-full opacity-20"
          />
          <motion.div
            animate={{ 
              y: [0, -10, 0],
              x: [0, 10, 0]
            }}
            transition={{ duration: 7, repeat: Infinity }}
            className="absolute bottom-20 left-1/4 w-8 h-8 bg-gradient-to-r from-green-400 to-blue-400 rounded-full opacity-20"
          />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full mb-6 text-sm font-medium text-blue-800"
            >
              <motion.div
                animate={{
                  rotate: [0, 360]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.div>
              <span>Interactive Learning Experience</span>
              <motion.div
                animate={{
                  y: [0, -3, 0],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Trophy className="h-4 w-4" />
              </motion.div>
            </motion.div>
            
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Learn & <motion.span 
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent bg-300% animate-gradient"
              >Master</motion.span>
              <br className="hidden sm:block" />
              <motion.span 
                animate={{
                  scale: [1, 1.05, 1]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="text-2xl sm:text-3xl lg:text-5xl"
              >with Fun!</motion.span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              🎯 Interactive courses with instant previews<br className="sm:hidden" /> 
              💡 Learn by doing, not just watching<br className="sm:hidden" /> 
              🚀 Start free, upgrade when you're hooked!
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4 text-sm text-gray-500 mb-8">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-500 fill-current" />
                <span className="font-semibold">4.8/5 average rating</span>
              </div>
              <span className="hidden sm:inline">•</span>
              <span>5,000+ happy students</span>
              <span className="hidden sm:inline">•</span>
              <span>🎉 Lifetime access</span>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <motion.button
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 10px 25px rgba(59, 130, 246, 0.3)",
                  y: -2
                }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  boxShadow: [
                    "0 4px 15px rgba(59, 130, 246, 0.2)",
                    "0 8px 25px rgba(147, 51, 234, 0.3)",
                    "0 4px 15px rgba(59, 130, 246, 0.2)"
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 relative overflow-hidden"
                onClick={() => document.getElementById('courses-grid').scrollIntoView({ behavior: 'smooth' })}
              >
                <motion.div
                  animate={{
                    x: ["-100%", "100%"]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 3
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                />
                <PlayCircle className="h-5 w-5" />
                <span>Try Courses Free!</span>
                <motion.div
                  animate={{
                    rotate: [0, 360]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>
              </motion.button>
              
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-2 text-gray-600 bg-white px-6 py-3 rounded-full shadow-md"
              >
                <Target className="h-5 w-5 text-green-500" />
                <span className="font-medium">No Credit Card Required</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="text-center group cursor-pointer"
                >
                  <motion.div 
                    className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-3 sm:mb-4 group-hover:shadow-lg transition-all duration-300"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                  </motion.div>
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 group-hover:text-blue-600 transition-colors">{stat.number}</div>
                  <div className="text-sm sm:text-base text-gray-600 group-hover:text-gray-800 transition-colors">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Course Categories */}
      <section className="py-12 sm:py-20 bg-gray-50" id="courses-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-100 to-blue-100 px-4 py-2 rounded-full mb-4 text-sm font-medium text-green-800"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Try Before You Buy</span>
              <Sparkles className="h-4 w-4" />
            </motion.div>
            
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Interactive Course Preview</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              🎮 Click any course to start learning instantly! <br className="sm:hidden" />
              ⚡ No signup required for previews
            </p>
          </motion.div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8 sm:mb-12 px-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center space-x-2 px-4 sm:px-6 py-2 sm:py-3 rounded-full font-semibold transition-all duration-300 text-sm sm:text-base ${
                    selectedCategory === category.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden sm:inline">{category.name}</span>
                  <span className="sm:hidden">{category.name.split(' ')[0]}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredCourses.map((course, index) => {
              const Icon = course.icon;
              const isActive = activePreview === course.id;
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden cursor-pointer ${
                    isActive ? 'ring-4 ring-blue-500 ring-opacity-50 shadow-2xl' : ''
                  }`}
                  onClick={() => !isActive && startPreview(course.id)}
                >
                  {/* Course Header */}
                  <div className={`h-2 bg-gradient-to-r ${course.color} relative`}>
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${previewProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    )}
                  </div>
                  
                  <div className="p-4 sm:p-6">
                    {/* Course Icon & Title */}
                    <div className="flex items-start space-x-3 sm:space-x-4 mb-4">
                      <motion.div 
                        className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r ${course.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative`}
                        whileHover={{ rotate: isActive ? 0 : 15 }}
                      >
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                        {isActive && (
                          <motion.div
                            className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500 }}
                          >
                            <PlayCircle className="h-3 w-3 text-white" />
                          </motion.div>
                        )}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors truncate">{course.title}</h3>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-xs sm:text-sm text-gray-500 space-y-1 sm:space-y-0">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>{course.duration}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>{course.students}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Preview Section */}
                    {isActive ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-blue-800 flex items-center space-x-2">
                            <Sparkles className="h-4 w-4" />
                            <span>Live Preview</span>
                          </h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              closePreview();
                            }}
                            className="text-gray-500 hover:text-gray-700 p-1"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{previewProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${previewProgress}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                        </div>
                        
                        {/* Lesson Preview */}
                        <div className="space-y-2">
                          {course.previewLessons.slice(0, 2).map((lesson, idx) => (
                            <div key={lesson.id} className={`flex items-center space-x-2 p-2 rounded text-sm ${
                              idx === 0 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              <CheckCircle className="h-4 w-4" />
                              <span className="flex-1">{lesson.title}</span>
                              <span className="text-xs">{lesson.duration}</span>
                            </div>
                          ))}
                        </div>
                        
                        {/* Play Controls */}
                        <div className="flex items-center justify-center space-x-4 mt-4">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePlayPause();
                            }}
                            className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                          >
                            {isPlaying ? <PauseCircle className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                          </motion.button>
                          
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsMuted(!isMuted);
                            }}
                            className="flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-full hover:bg-gray-700 transition-colors"
                          >
                            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          </motion.button>
                        </div>
                      </motion.div>
                    ) : (
                      <>
                        {/* Description */}
                        <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">{course.description}</p>

                        {/* Features */}
                        <div className="space-y-2 mb-4">
                          {course.features.slice(0, 2).map((feature, idx) => (
                            <div key={idx} className="flex items-center space-x-2">
                              <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                              <span className="text-gray-700 text-xs sm:text-sm truncate">{feature}</span>
                            </div>
                          ))}
                          <div className="text-xs sm:text-sm text-blue-600 font-medium">+{course.features.length - 2} more features</div>
                        </div>
                      </>
                    )}

                    {/* Course Info */}
                    <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="text-xl sm:text-2xl font-bold text-gray-900">{course.price}</div>
                        <div className="text-xs sm:text-sm text-gray-500">{course.level}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-500 fill-current" />
                          <span className="font-semibold text-sm">{course.rating}</span>
                        </div>
                        <div className="text-xs text-gray-500">rating</div>
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-2 sm:space-y-3">
                      {!isActive ? (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            startPreview(course.id);
                          }}
                          className={`w-full bg-gradient-to-r ${course.color} text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-300 text-sm sm:text-base`}
                        >
                          <PlayCircle className="h-4 w-4" />
                          <span>🎮 Try Free Preview!</span>
                          <Sparkles className="h-4 w-4" />
                        </motion.button>
                      ) : (
                        <Link
                          to="/contact"
                          className={`w-full bg-gradient-to-r ${course.color} text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-300 text-sm sm:text-base`}
                        >
                          <span>Enroll Full Course</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                      
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-300 text-sm sm:text-base"
                      >
                        View Full Curriculum
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Start Learning?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of students who have transformed their careers with our courses.
              Get lifetime access and start learning today!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>Get Started Today</span>
                <Zap className="h-5 w-5" />
              </Link>
              <Link
                to="/about"
                className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                Learn About Me
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Confetti Animation */}
      <AnimatePresence>
        {confetti.map((particle) => (
          <motion.div
            key={particle.id}
            initial={{ 
              x: particle.x, 
              y: particle.y, 
              opacity: 1,
              rotate: 0
            }}
            animate={{ 
              y: window.innerHeight + 100,
              x: particle.x + (Math.random() - 0.5) * 200,
              rotate: 360,
              opacity: 0
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 3,
              ease: "easeOut"
            }}
            className="fixed pointer-events-none z-40"
            style={{
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              borderRadius: '50%'
            }}
          />
        ))}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={closePaymentModal}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full mx-4 relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Animated Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-50" />
              
              {/* Floating Elements */}
              <motion.div
                animate={{ 
                  y: [-10, 10, -10],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute top-4 right-4 text-yellow-400"
              >
                <Sparkles className="h-6 w-6" />
              </motion.div>
              
              <motion.div
                animate={{ 
                  y: [10, -10, 10],
                  rotate: [0, -5, 5, 0]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }}
                className="absolute bottom-4 left-4 text-blue-400"
              >
                <Star className="h-5 w-5" />
              </motion.div>
              
              <div className="relative z-10">
                {/* Close Button */}
                <button
                  onClick={closePaymentModal}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="h-4 w-4 text-gray-600" />
                </button>
                
                {/* Content */}
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 500 }}
                    className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Lock className="h-8 w-8 text-white" />
                  </motion.div>
                  
                  <motion.h3
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl font-bold text-gray-900 mb-2"
                  >
                    🎉 Loving it so far?
                  </motion.h3>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-600 mb-6 leading-relaxed"
                  >
                    You've completed <span className="font-semibold text-blue-600">40%</span> of the preview! 
                    <br />Unlock the full course to continue your learning journey! 🚀
                  </motion.p>
                  
                  {/* Benefits */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-3 mb-6 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-700">Complete course access</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <Award className="h-4 w-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">Certificate of completion</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-purple-600" />
                      </div>
                      <span className="text-sm text-gray-700">Community access & support</span>
                    </div>
                  </motion.div>
                  
                  {/* Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="space-y-3"
                  >
                    <Link
                      to="/contact"
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Unlock Full Course</span>
                      <Sparkles className="h-4 w-4" />
                    </Link>
                    
                    <button
                      onClick={closePaymentModal}
                      className="w-full border border-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-300"
                    >
                      Maybe Later
                    </button>
                  </motion.div>
                  
                  {/* Fun Element */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-4 text-xs text-gray-500"
                  >
                    💡 <span className="italic">Join 5,000+ students already learning!</span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Courses;