const express = require('express');
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');

const router = express.Router();

// Rate limiting for email routes
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // limit each IP to 5 emails per hour
  message: { message: 'Too many emails sent, please try again later.' }
});

// Create transporter for sending emails
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // Use App Password for Gmail
    }
  });
};

// Validation middleware for contact form
const validateContactForm = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
];

// @route   POST /api/email/contact
// @desc    Send contact form email
// @access  Public
router.post('/contact', emailLimiter, validateContactForm, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, subject, message } = req.body;

    // Check if email configuration is set up
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.ADMIN_EMAIL) {
      console.error('Email configuration missing');
      return res.status(500).json({
        message: 'Email service is not configured. Please try again later.'
      });
    }

    const transporter = createTransporter();

    // Email content for admin
    const adminEmailContent = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Contact Details</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          
          <div style="background-color: #ffffff; padding: 20px; border: 1px solid #dee2e6; border-radius: 5px;">
            <h3 style="color: #007bff; margin-top: 0;">Message</h3>
            <p style="line-height: 1.6; color: #333;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; border-radius: 5px;">
            <p style="margin: 0; font-size: 12px; color: #6c757d;">
              This email was sent from your business website contact form.
              <br>Received at: ${new Date().toLocaleString()}
            </p>
          </div>
        </div>
      `
    };

    // Auto-reply email content for user
    const autoReplyContent = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Thank you for contacting us - ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            Thank You for Your Message!
          </h2>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            Dear ${name},
          </p>
          
          <p style="line-height: 1.6; color: #333;">
            Thank you for reaching out to us. We have received your message and will get back to you as soon as possible.
          </p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Your Message Summary</h3>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p style="font-style: italic; color: #6c757d;">${message.substring(0, 200)}${message.length > 200 ? '...' : ''}</p>
          </div>
          
          <p style="line-height: 1.6; color: #333;">
            We typically respond within 24-48 hours during business days. If your inquiry is urgent, please don't hesitate to contact us directly.
          </p>
          
          <div style="margin-top: 30px; padding: 20px; background-color: #007bff; color: white; border-radius: 5px; text-align: center;">
            <h3 style="margin-top: 0; color: white;">Stay Connected</h3>
            <p style="margin-bottom: 0;">Follow us for updates and news about our latest apps and courses!</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; border-radius: 5px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #6c757d;">
              This is an automated response. Please do not reply to this email.
              <br>© ${new Date().getFullYear()} Business Website. All rights reserved.
            </p>
          </div>
        </div>
      `
    };

    // Send email to admin
    await transporter.sendMail(adminEmailContent);
    
    // Send auto-reply to user
    await transporter.sendMail(autoReplyContent);

    res.json({
      message: 'Your message has been sent successfully! We will get back to you soon.',
      success: true
    });

  } catch (error) {
    console.error('Email sending error:', error);
    
    // Check if it's a specific email error
    if (error.code === 'EAUTH') {
      return res.status(500).json({
        message: 'Email authentication failed. Please try again later.'
      });
    }
    
    if (error.code === 'ECONNECTION') {
      return res.status(500).json({
        message: 'Unable to connect to email service. Please try again later.'
      });
    }

    res.status(500).json({
      message: 'Failed to send email. Please try again later.',
      success: false
    });
  }
});

// @route   POST /api/email/newsletter
// @desc    Subscribe to newsletter
// @access  Public
router.post('/newsletter', emailLimiter, [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    // Check if email configuration is set up
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.ADMIN_EMAIL) {
      return res.status(500).json({
        message: 'Newsletter service is not configured.'
      });
    }

    const transporter = createTransporter();

    // Notification email to admin
    const adminNotification = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: 'New Newsletter Subscription',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #28a745;">New Newsletter Subscription</h2>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subscribed at:</strong> ${new Date().toLocaleString()}</p>
        </div>
      `
    };

    // Welcome email to subscriber
    const welcomeEmail = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to Our Newsletter!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #007bff;">Welcome to Our Newsletter!</h2>
          <p>Thank you for subscribing to our newsletter. You'll receive updates about our latest apps, courses, and exclusive content.</p>
          <p>Stay tuned for exciting updates!</p>
        </div>
      `
    };

    // Send emails
    await transporter.sendMail(adminNotification);
    await transporter.sendMail(welcomeEmail);

    res.json({
      message: 'Successfully subscribed to newsletter!',
      success: true
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      message: 'Failed to subscribe to newsletter. Please try again later.',
      success: false
    });
  }
});

// @route   GET /api/email/test
// @desc    Test email configuration
// @access  Private (Admin only)
router.get('/test', async (req, res) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({
        message: 'Email configuration is missing',
        configured: false
      });
    }

    const transporter = createTransporter();
    
    // Verify connection
    await transporter.verify();
    
    res.json({
      message: 'Email configuration is working correctly',
      configured: true
    });

  } catch (error) {
    console.error('Email test error:', error);
    res.status(500).json({
      message: 'Email configuration test failed',
      configured: false,
      error: error.message
    });
  }
});

module.exports = router;