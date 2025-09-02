import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
  Zap
} from 'lucide-react';

const Courses = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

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

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              Learn & <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Master</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Comprehensive courses designed to take you from beginner to expert in 
              essential tech skills, cybersecurity, and app development.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500 mb-8">
              <Star className="h-5 w-5 text-yellow-500 fill-current" />
              <span className="font-semibold">4.8/5 average rating</span>
              <span>•</span>
              <span>5,000+ students</span>
              <span>•</span>
              <span>Lifetime access</span>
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
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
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

      {/* Course Categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Course Categories</h2>
            <p className="text-xl text-gray-600">
              Choose from our comprehensive selection of courses
            </p>
          </motion.div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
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
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{category.name}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course, index) => {
              const Icon = course.icon;
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden card-hover"
                >
                  {/* Course Header */}
                  <div className={`h-2 bg-gradient-to-r ${course.color}`} />
                  
                  <div className="p-6">
                    {/* Course Icon & Title */}
                    <div className="flex items-start space-x-4 mb-4">
                      <div className={`flex-shrink-0 w-12 h-12 bg-gradient-to-r ${course.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{course.title}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{course.duration}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4" />
                            <span>{course.students}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">{course.description}</p>

                    {/* Features */}
                    <div className="space-y-2 mb-6">
                      {course.features.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">{feature}</span>
                        </div>
                      ))}
                      {course.features.length > 3 && (
                        <div className="text-sm text-gray-500">+{course.features.length - 3} more features</div>
                      )}
                    </div>

                    {/* Course Info */}
                    <div className="flex items-center justify-between mb-6 p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">{course.price}</div>
                        <div className="text-sm text-gray-500">{course.level}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="font-semibold">{course.rating}</span>
                        </div>
                        <div className="text-sm text-gray-500">rating</div>
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3">
                      <Link
                        to="/contact"
                        className={`w-full bg-gradient-to-r ${course.color} text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:scale-105 transition-all duration-300`}
                      >
                        <span>Enroll Now</span>
                        <Play className="h-4 w-4" />
                      </Link>
                      <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-300">
                        View Curriculum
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
    </div>
  );
};

export default Courses;