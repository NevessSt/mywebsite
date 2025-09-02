import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Smartphone, 
  GraduationCap, 
  ShoppingCart, 
  Users, 
  Code, 
  Shield, 
  BookOpen, 
  Zap,
  CheckCircle,
  ArrowRight,
  Star,
  Clock,
  Award,
  Target
} from 'lucide-react';

const Services = () => {
  const mainServices = [
    {
      icon: Smartphone,
      title: 'Mobile App Development',
      subtitle: 'Build & Sell Apps',
      description: 'Custom mobile applications for iOS and Android platforms with modern UI/UX design and robust functionality.',
      features: [
        'Cross-platform development (React Native, Flutter)',
        'Native iOS and Android apps',
        'UI/UX design and prototyping',
        'App store optimization and deployment',
        'Maintenance and updates'
      ],
      pricing: 'Starting at $2,999',
      duration: '4-8 weeks',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-50 to-cyan-50'
    },
    {
      icon: GraduationCap,
      title: 'Teaching / Tutorials',
      subtitle: 'Learn & Grow',
      description: 'Comprehensive courses and personalized tutoring in essential tech skills for students and professionals.',
      features: [
        'Microsoft Office Suite (Word, Excel, PowerPoint)',
        'Mobile and web app development',
        'Cybersecurity with Kali Linux',
        'Programming fundamentals',
        '1-on-1 mentoring sessions'
      ],
      pricing: 'Starting at $49/hour',
      duration: 'Flexible scheduling',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-50 to-pink-50'
    },
    {
      icon: ShoppingCart,
      title: 'App Marketplace',
      subtitle: 'Buy & Sell Apps',
      description: 'A curated marketplace for high-quality mobile applications, perfect for entrepreneurs and businesses.',
      features: [
        'Pre-built mobile applications',
        'Source code included',
        'Documentation and setup guides',
        'Post-purchase support',
        'Custom modifications available'
      ],
      pricing: '$299 - $4,999',
      duration: 'Instant delivery',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-50 to-emerald-50'
    },
    {
      icon: Users,
      title: 'Consulting',
      subtitle: 'Personalized Help',
      description: 'Expert consulting services for businesses looking to leverage technology for growth and security.',
      features: [
        'Technology strategy and planning',
        'Security audits and assessments',
        'Digital transformation guidance',
        'Team training and workshops',
        'Project management and oversight'
      ],
      pricing: 'Starting at $150/hour',
      duration: 'Project-based',
      color: 'from-orange-500 to-red-500',
      bgColor: 'from-orange-50 to-red-50'
    },
  ];

  const specializations = [
    {
      icon: Code,
      title: 'Full-Stack Development',
      description: 'End-to-end web and mobile application development'
    },
    {
      icon: Shield,
      title: 'Cybersecurity',
      description: 'Ethical hacking, penetration testing, and security consulting'
    },
    {
      icon: BookOpen,
      title: 'Technical Education',
      description: 'Structured learning programs and personalized mentoring'
    },
    {
      icon: Target,
      title: 'Business Solutions',
      description: 'Custom software solutions for business automation'
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Startup Founder',
      content: 'TechMaster built our MVP in just 6 weeks. The quality and attention to detail exceeded our expectations.',
      rating: 5
    },
    {
      name: 'Mike Chen',
      role: 'IT Manager',
      content: 'The cybersecurity training was comprehensive and practical. Our team is now much more security-aware.',
      rating: 5
    },
    {
      name: 'Lisa Rodriguez',
      role: 'Business Owner',
      content: 'Bought an e-commerce app from the marketplace. Great value and excellent support throughout the setup.',
      rating: 5
    },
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
              My <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Services</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              From building cutting-edge applications to teaching essential tech skills, 
              I offer comprehensive services to help you succeed in the digital world.
            </p>
            <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-blue-600" />
                <span>5+ Years Experience</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-500" />
                <span>4.9/5 Rating</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <span>500+ Happy Clients</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Services */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What I Offer</h2>
            <p className="text-xl text-gray-600">
              Comprehensive services tailored to your needs
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {mainServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group relative overflow-hidden rounded-2xl bg-white border border-gray-200 hover:shadow-2xl transition-all duration-500"
                >
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${service.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  <div className="relative p-8">
                    {/* Header */}
                    <div className="flex items-start space-x-4 mb-6">
                      <div className={`flex-shrink-0 w-16 h-16 bg-gradient-to-r ${service.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">{service.title}</h3>
                        <p className="text-blue-600 font-medium">{service.subtitle}</p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 mb-6">{service.description}</p>

                    {/* Features */}
                    <div className="space-y-3 mb-6">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pricing & Duration */}
                    <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg group-hover:bg-white/50 transition-colors duration-300">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">{service.pricing}</div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Clock className="h-4 w-4" />
                          <span>{service.duration}</span>
                        </div>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <Link
                      to="/contact"
                      className={`group/btn w-full bg-gradient-to-r ${service.color} text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:scale-105 transition-all duration-300`}
                    >
                      <span>Get Started</span>
                      <ArrowRight className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">My Specializations</h2>
            <p className="text-xl text-gray-600">
              Areas where I excel and can provide the most value
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {specializations.map((spec, index) => {
              const Icon = spec.icon;
              return (
                <motion.div
                  key={spec.title}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group text-center p-6 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 card-hover"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{spec.title}</h3>
                  <p className="text-gray-600">{spec.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Clients Say</h2>
            <p className="text-xl text-gray-600">
              Real feedback from satisfied clients
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-50 p-6 rounded-xl"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.content}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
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
              Ready to Get Started?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Let's discuss your project and find the perfect solution for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>Start Your Project</span>
                <Zap className="h-5 w-5" />
              </Link>
              <Link
                to="/portfolio"
                className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                View My Work
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Services;