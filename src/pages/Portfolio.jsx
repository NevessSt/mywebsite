import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ExternalLink, 
  Github, 
  Smartphone, 
  Globe, 
  Shield, 
  BookOpen,
  Filter,
  Eye,
  Star,
  Calendar,
  Code,
  Zap,
  Award,
  Users,
  Download,
  Play
} from 'lucide-react';

const Portfolio = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [hoveredProject, setHoveredProject] = useState(null);

  const filters = [
    { id: 'all', name: 'All Projects', icon: Filter },
    { id: 'mobile', name: 'Mobile Apps', icon: Smartphone },
    { id: 'web', name: 'Websites', icon: Globe },
    { id: 'cybersecurity', name: 'Cybersecurity', icon: Shield },
    { id: 'teaching', name: 'Teaching Projects', icon: BookOpen },
  ];

  const projects = [
    // Mobile Apps
    {
      id: 1,
      category: 'mobile',
      title: 'TaskMaster Pro',
      description: 'A comprehensive task management app with AI-powered scheduling, team collaboration, and advanced analytics.',
      image: '/api/placeholder/400/300',
      technologies: ['React Native', 'Node.js', 'MongoDB', 'AI/ML'],
      status: 'Live',
      date: '2024',
      downloads: '10K+',
      rating: 4.8,
      features: [
        'AI-powered task scheduling',
        'Real-time team collaboration',
        'Advanced analytics dashboard',
        'Cross-platform synchronization'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 2,
      category: 'mobile',
      title: 'CryptoTracker',
      description: 'Real-time cryptocurrency tracking app with portfolio management, price alerts, and market analysis.',
      image: '/api/placeholder/400/300',
      technologies: ['Flutter', 'Firebase', 'REST APIs', 'Charts'],
      status: 'Live',
      date: '2024',
      downloads: '25K+',
      rating: 4.9,
      features: [
        'Real-time price tracking',
        'Portfolio management',
        'Custom price alerts',
        'Market trend analysis'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-yellow-500 to-orange-500'
    },
    {
      id: 3,
      category: 'mobile',
      title: 'FitnessPal',
      description: 'Personal fitness tracking app with workout plans, nutrition tracking, and social features.',
      image: '/api/placeholder/400/300',
      technologies: ['React Native', 'Express.js', 'PostgreSQL', 'ML'],
      status: 'In Development',
      date: '2024',
      downloads: 'Coming Soon',
      rating: null,
      features: [
        'Custom workout plans',
        'Nutrition tracking',
        'Progress analytics',
        'Social challenges'
      ],
      links: {
        live: null,
        github: '#',
        demo: '#'
      },
      color: 'from-green-500 to-emerald-500'
    },
    // Websites
    {
      id: 4,
      category: 'web',
      title: 'E-Commerce Platform',
      description: 'Full-stack e-commerce solution with admin dashboard, payment integration, and inventory management.',
      image: '/api/placeholder/400/300',
      technologies: ['React', 'Node.js', 'Stripe', 'MongoDB'],
      status: 'Live',
      date: '2023',
      downloads: null,
      rating: null,
      features: [
        'Complete shopping experience',
        'Admin dashboard',
        'Payment processing',
        'Inventory management'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 5,
      category: 'web',
      title: 'Learning Management System',
      description: 'Comprehensive LMS with course creation, student tracking, and interactive learning tools.',
      image: '/api/placeholder/400/300',
      technologies: ['Next.js', 'Prisma', 'PostgreSQL', 'WebRTC'],
      status: 'Live',
      date: '2023',
      downloads: null,
      rating: null,
      features: [
        'Course creation tools',
        'Student progress tracking',
        'Live video sessions',
        'Interactive assignments'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-indigo-500 to-purple-500'
    },
    // Cybersecurity
    {
      id: 6,
      category: 'cybersecurity',
      title: 'Network Security Scanner',
      description: 'Advanced network vulnerability scanner with automated reporting and threat detection.',
      image: '/api/placeholder/400/300',
      technologies: ['Python', 'Kali Linux', 'Nmap', 'Custom Scripts'],
      status: 'Open Source',
      date: '2023',
      downloads: '5K+',
      rating: null,
      features: [
        'Automated vulnerability scanning',
        'Detailed security reports',
        'Custom scan configurations',
        'Integration with security tools'
      ],
      links: {
        live: null,
        github: '#',
        demo: '#'
      },
      color: 'from-red-500 to-orange-500'
    },
    {
      id: 7,
      category: 'cybersecurity',
      title: 'Penetration Testing Toolkit',
      description: 'Comprehensive toolkit for ethical hackers with automated testing scripts and reporting.',
      image: '/api/placeholder/400/300',
      technologies: ['Python', 'Bash', 'Metasploit', 'Custom Tools'],
      status: 'Open Source',
      date: '2024',
      downloads: '3K+',
      rating: null,
      features: [
        'Automated penetration testing',
        'Custom exploit scripts',
        'Comprehensive reporting',
        'Integration with Kali tools'
      ],
      links: {
        live: null,
        github: '#',
        demo: '#'
      },
      color: 'from-gray-700 to-gray-900'
    },
    // Teaching Projects
    {
      id: 8,
      category: 'teaching',
      title: 'Interactive Coding Tutorials',
      description: 'Interactive web-based coding tutorials with real-time code execution and feedback.',
      image: '/api/placeholder/400/300',
      technologies: ['React', 'Monaco Editor', 'Docker', 'WebSockets'],
      status: 'Live',
      date: '2024',
      downloads: null,
      rating: null,
      features: [
        'Real-time code execution',
        'Interactive exercises',
        'Progress tracking',
        'Multi-language support'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-teal-500 to-green-500'
    },
    {
      id: 9,
      category: 'teaching',
      title: 'Cybersecurity Lab Simulator',
      description: 'Virtual cybersecurity lab for hands-on learning with simulated network environments.',
      image: '/api/placeholder/400/300',
      technologies: ['Docker', 'VirtualBox', 'Python', 'Web Interface'],
      status: 'Beta',
      date: '2024',
      downloads: null,
      rating: null,
      features: [
        'Virtual network environments',
        'Hands-on security exercises',
        'Progress tracking',
        'Automated grading'
      ],
      links: {
        live: '#',
        github: '#',
        demo: '#'
      },
      color: 'from-blue-600 to-indigo-600'
    },
  ];

  const filteredProjects = selectedFilter === 'all' 
    ? projects 
    : projects.filter(project => project.category === selectedFilter);

  const stats = [
    { icon: Code, number: '50+', label: 'Projects Completed' },
    { icon: Users, number: '100K+', label: 'Users Reached' },
    { icon: Download, number: '50K+', label: 'Total Downloads' },
    { icon: Award, number: '15+', label: 'Awards & Recognition' },
  ];

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              My <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Portfolio</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Explore my collection of mobile apps, web applications, cybersecurity tools, 
              and educational projects that showcase my expertise and passion for technology.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
              <Star className="h-5 w-5 text-yellow-400 fill-current" />
              <span>50+ projects completed</span>
              <span>•</span>
              <span>100K+ users reached</span>
              <span>•</span>
              <span>Open source contributor</span>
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

      {/* Portfolio Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Projects</h2>
            <p className="text-xl text-gray-600">
              A showcase of my best work across different technologies and domains
            </p>
          </motion.div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {filters.map((filter) => {
              const Icon = filter.icon;
              return (
                <motion.button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                    selectedFilter === filter.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{filter.name}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                onHoverStart={() => setHoveredProject(project.id)}
                onHoverEnd={() => setHoveredProject(null)}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden card-hover"
              >
                {/* Project Image */}
                <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-20`} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-20 h-20 bg-gradient-to-r ${project.color} rounded-full flex items-center justify-center`}>
                      <Code className="h-10 w-10 text-white" />
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      project.status === 'Live' ? 'bg-green-100 text-green-800' :
                      project.status === 'In Development' ? 'bg-yellow-100 text-yellow-800' :
                      project.status === 'Beta' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status}
                    </span>
                  </div>

                  {/* Hover Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: hoveredProject === project.id ? 1 : 0 }}
                    className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center space-x-4"
                  >
                    {project.links.live && (
                      <motion.a
                        href={project.links.live}
                        whileHover={{ scale: 1.1 }}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors"
                      >
                        <ExternalLink className="h-5 w-5" />
                      </motion.a>
                    )}
                    {project.links.github && (
                      <motion.a
                        href={project.links.github}
                        whileHover={{ scale: 1.1 }}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors"
                      >
                        <Github className="h-5 w-5" />
                      </motion.a>
                    )}
                    {project.links.demo && (
                      <motion.a
                        href={project.links.demo}
                        whileHover={{ scale: 1.1 }}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors"
                      >
                        <Play className="h-5 w-5" />
                      </motion.a>
                    )}
                  </motion.div>
                </div>

                {/* Project Content */}
                <div className="p-6">
                  {/* Title & Date */}
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {project.title}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{project.date}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{project.description}</p>

                  {/* Technologies */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Features */}
                  <div className="space-y-1 mb-4">
                    {project.features.slice(0, 2).map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <div className={`w-2 h-2 bg-gradient-to-r ${project.color} rounded-full`} />
                        <span className="text-gray-700 text-sm">{feature}</span>
                      </div>
                    ))}
                    {project.features.length > 2 && (
                      <div className="text-sm text-gray-500">+{project.features.length - 2} more features</div>
                    )}
                  </div>

                  {/* Stats */}
                  {(project.downloads || project.rating) && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-4">
                      {project.downloads && (
                        <div className="flex items-center space-x-1">
                          <Download className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-semibold">{project.downloads}</span>
                        </div>
                      )}
                      {project.rating && (
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-semibold">{project.rating}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    {project.links.live && (
                      <a
                        href={project.links.live}
                        className={`flex-1 bg-gradient-to-r ${project.color} text-white px-4 py-2 rounded-lg font-semibold text-center hover:shadow-lg transform hover:scale-105 transition-all duration-300`}
                      >
                        View Live
                      </a>
                    )}
                    {project.links.github && (
                      <a
                        href={project.links.github}
                        className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium text-center hover:bg-gray-50 transition-colors duration-300"
                      >
                        View Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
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
              Let's Work Together
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Have a project in mind? I'd love to help bring your ideas to life with 
              cutting-edge technology and innovative solutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>Start a Project</span>
                <Zap className="h-5 w-5" />
              </Link>
              <Link
                to="/marketplace"
                className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                Browse Apps
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Portfolio;