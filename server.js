const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 3001;

// Simple request logger to help debugging route mismatches (moved to top)
app.use((req, res, next) => {
    console.log(`➡️  ${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// File paths for persistence
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '{}');
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]');

// Read/write helpers
const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
const getOrders = () => JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
const saveUsers = (data) => fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
const saveOrders = (data) => fs.writeFileSync(ORDERS_FILE, JSON.stringify(data, null, 2));

// In-memory caching
let users = getUsers();
let orders = getOrders();

// Gmail OAuth2 transporter
let transporter;

// Twilio Client
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Initialize Gmail transporter
async function initializeGmailTransporter() {
    try {
        // Using Gmail App Password with explicit SMTP settings
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_EMAIL,
                pass: process.env.GMAIL_APP_PASSWORD
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        // Test the connection
        await transporter.verify();
        console.log('✅ Gmail configured and connected successfully');
    } catch (error) {
        console.error('❌ Gmail setup failed:', error.message);
        console.log('⚠️  Email functionality will not work. See BACKEND_SETUP.md');
    }
}

// Initialize on startup
initializeGmailTransporter();

// Send verification email
async function sendVerificationEmail(email, verificationCode) {
    if (!transporter) {
        console.warn('⚠️  Transporter not initialized, skipping email send');
        return false;
    }

    const verificationLink = `http://localhost:8000?verify=${verificationCode}`;
    
    const mailOptions = {
        from: process.env.GMAIL_EMAIL,
        to: email,
        subject: 'LUXE E-Commerce - Verify Your Email',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #D4AF37; text-align: center;">Welcome to LUXE Premium E-Commerce!</h2>
                <p style="font-size: 16px; line-height: 1.5;">Thank you for creating an account. Please verify your email address to complete your registration.</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationLink}" style="background-color: #D4AF37; color: #0A0A0A; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">✅ Verify My Email</a>
                </div>
                
                <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:</p>
                <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 3px; font-family: monospace;">${verificationLink}</p>
                
                <p style="font-size: 14px; color: #666;">Verification code: <strong style="background-color: #fff3cd; padding: 2px 4px; border-radius: 2px;">${verificationCode}</strong></p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999;">This link expires in 24 hours. If you didn't create this account, please ignore this email.</p>
                <p style="font-size: 12px; color: #999; text-align: center;">© 2026 LUXE E-Commerce</p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Verification email sent to ${email}`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to send email to ${email}:`, error.message);
        return false;
    }
}

// Twilio SMS Notification
async function sendOrderSMS(phone, orderData) {
    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
        console.warn('⚠️  Twilio not configured, skipping SMS');
        return false;
    }
    try {
        const message = await twilioClient.messages.create({
            body: `LUXE: Order ${orderData.orderId} confirmed! Total: $${orderData.total.toFixed(2)}. Tracking: ${orderData.trackingNumber}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });
        console.log(`✅ SMS sent: ${message.sid}`);
        return true;
    } catch (error) {
        console.error('❌ SMS failed:', error.message);
        return false;
    }
}

// Twilio Voice Notification
async function makeOrderCall(phone, orderData) {
    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
        console.warn('⚠️  Twilio not configured, skipping call');
        return false;
    }
    try {
        const call = await twilioClient.calls.create({
            twiml: `<Response><Say>Hello ${orderData.customerName}, your Luxe order ${orderData.orderId} has been successfully placed. Thank you for shopping with us!</Say></Response>`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });
        console.log(`✅ Call initiated: ${call.sid}`);
        return true;
    } catch (error) {
        console.error('❌ Call failed:', error.message);
        return false;
    }
}

// Twilio WhatsApp Notification
async function sendOrderWhatsApp(phone, orderData) {
    if (!twilioClient || !process.env.TWILIO_WHATSAPP_NUMBER) {
        console.warn('⚠️  Twilio WhatsApp not configured, skipping WhatsApp');
        return false;
    }
    try {
        // Precise phone normalization for WhatsApp (E.164 format: +[digits])
        const cleanPhone = '+' + phone.replace(/\D/g, '');
        
        console.log(`📤 Attempting to send WhatsApp to: ${cleanPhone} from ${process.env.TWILIO_WHATSAPP_NUMBER}`);
        
        const message = await twilioClient.messages.create({
            from: process.env.TWILIO_WHATSAPP_NUMBER,
            body: `*LUXE Order Confirmation*\n\nHi ${orderData.customerName},\n\nYour order *${orderData.orderId}* has been confirmed!\nTotal: $${orderData.total.toFixed(2)}\nTracking: ${orderData.trackingNumber}\n\nThank you for choosing LUXE!`,
            to: `whatsapp:${cleanPhone}`
        });
        console.log(`✅ WhatsApp sent successfully! SID: ${message.sid}`);
        return true;
    } catch (error) {
        console.error('❌ WhatsApp notification failed:', error.message);
        if (error.code === 21608) {
            console.error('💡 TIP: You are likely using Twilio Sandbox. The recipient MUST send "join <keyword>" to your Twilio WhatsApp number first.');
        }
        return false;
    }
}

// Send order confirmation email
async function sendOrderConfirmationEmail(email, orderData) {
    if (!transporter) {
        console.warn('⚠️  Transporter not initialized, skipping order email send');
        return false;
    }

    const orderItems = orderData.items.map(item => 
        `<tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>`
    ).join('');

    const mailOptions = {
        from: process.env.GMAIL_EMAIL,
        to: email,
        subject: `LUXE Order Confirmation - ${orderData.orderId}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #D4AF37; text-align: center;">Thank you for your order!</h1>
                <p style="font-size: 16px; line-height: 1.5;">Hi ${orderData.customerName},</p>
                <p style="font-size: 16px; line-height: 1.5;">Your order has been successfully placed. Here are the details:</p>
                
                <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
                    <h3 style="margin-top: 0;">Order Details</h3>
                    <p><strong>Order ID:</strong> ${orderData.orderId}</p>
                    <p><strong>Tracking Number:</strong> ${orderData.trackingNumber}</p>
                    <p><strong>Estimated Delivery:</strong> 3-5 Business Days</p>
                    <p><strong>Shipping Address:</strong><br>
                    ${orderData.shippingAddress.name}<br>
                    ${orderData.shippingAddress.address}<br>
                    ${orderData.shippingAddress.city}, ${orderData.shippingAddress.zipCode}</p>                <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                    <thead>
                        <tr style="background: #D4AF37; color: white;">
                            <th style="padding: 10px; text-align: left;">Product</th>
                            <th style="padding: 10px; text-align: center;">Qty</th>
                            <th style="padding: 10px; text-align: right;">Price</th>
                            <th style="padding: 10px; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orderItems}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" style="padding: 10px; text-align: right; border-top: 2px solid #D4AF37;"><strong>Order Total:</strong></td>
                            <td style="padding: 10px; text-align: right; border-top: 2px solid #D4AF37;"><strong>$${orderData.total.toFixed(2)}</strong></td>
                        </tr>
                    </tfoot>
                </table>

                <div style="text-align: center; margin-top: 30px;">
                    <a href="http://localhost:8000" style="background-color: #0A0A0A; color: #D4AF37; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Track Your Order</a>
                </div>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">If you have any questions, please reply to this email.</p>
                <p style="font-size: 12px; color: #999; text-align: center;">© 2026 LUXE Premium E-Commerce</p>
            </div>
        `
    };

    console.log(`📤 Preparing to send order email to: ${email} for Order ID: ${orderData.orderId}`);

    try {
        console.log(`📨 Mail options loaded. Subject: ${mailOptions.subject}. Sending...`);
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Order confirmation email sent to ${email} successfully! MessageId: ${info.messageId}`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to send order email to ${email}:`, error.message);
        console.error('Stack trace:', error.stack);
        return false;
    }
}

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date() });
});

// Get products endpoint
app.get('/api/products', (req, res) => {
    try {
        const productsData = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
        res.json(JSON.parse(productsData));
    } catch (error) {
        console.error('Error reading products:', error);
        res.status(500).json({ error: 'Failed to load products' });
    }
});

// Register endpoint
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                error: 'Name, email, and password are required' 
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                error: 'Password must be at least 6 characters' 
            });
        }

        // Check if email already exists
        if (users[email]) {
            return res.status(400).json({ 
                success: false, 
                error: 'This email is already registered' 
            });
        }

        // Generate verification code
        const verificationCode = Math.random().toString(36).substring(2, 15) + 
                                Math.random().toString(36).substring(2, 15);

        // Hash password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Store user (with verification code)
        users[email] = {
            name,
            email,
            password: hashedPassword,
            verified: false,
            verificationCode,
            createdAt: new Date()
        };
        saveUsers(users); // Persist constraint

        // Send verification email
        const emailSent = await sendVerificationEmail(email, verificationCode);

        if (emailSent) {
            res.json({ 
                success: true, 
                message: 'Registration successful. Check your email for verification link.',
                email
            });
        } else {
            // Email failed but user is created
            res.json({ 
                success: true,
                message: 'Registration successful but email could not be sent. Please verify manually.',
                email,
                warning: 'Email service is not configured'
            });
        }

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email and password are required' 
            });
        }

        const user = users[email];

        if (!user) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid email or password' 
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid email or password' 
            });
        }

        if (!user.verified) {
            return res.status(403).json({ 
                success: false, 
                error: 'Please verify your email first',
                requiresVerification: true
            });
        }

        res.json({ 
            success: true, 
            user: {
                name: user.name,
                email: user.email,
                verified: user.verified
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Verify email endpoint
app.post('/api/verify-email', (req, res) => {
    try {
        const { email, code } = req.body;

        if (!code) {
            return res.status(400).json({ 
                success: false, 
                error: 'Verification code is required' 
            });
        }

        let user = null;
        let userEmail = null;

        // If email is provided, use it directly
        if (email) {
            user = users[email];
            userEmail = email;
        } else {
            // If no email provided, find user by verification code
            for (const [emailKey, userData] of Object.entries(users)) {
                if (userData.verificationCode === code) {
                    user = userData;
                    userEmail = emailKey;
                    break;
                }
            }
        }

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'User not found or invalid verification code' 
            });
        }

        if (user.verificationCode !== code) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid verification code' 
            });
        }

        // Mark email as verified
        user.verified = true;
        delete user.verificationCode; // Remove the code
        saveUsers(users); // Persist changes

        res.json({ 
            success: true, 
            message: 'Email verified successfully! You can now login.',
            user: {
                name: user.name,
                email: userEmail,
                verified: user.verified
            }
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// GET endpoint for email verification (accessed via email link)
app.get('/api/verify-email', (req, res) => {
    try {
        const { code } = req.query;

        if (!code) {
            return res.status(400).send(`
                <html>
                <head><title>Email Verification Failed</title></head>
                <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2>❌ Verification Failed</h2>
                    <p>Invalid verification link. No verification code provided.</p>
                    <p><a href="http://localhost:8000">Return to LUXE</a></p>
                </body>
                </html>
            `);
        }

        // Find user by verification code
        let userEmail = null;
        for (const [email, userData] of Object.entries(users)) {
            if (userData.verificationCode === code) {
                userEmail = email;
                break;
            }
        }

        if (!userEmail) {
            return res.status(400).send(`
                <html>
                <head><title>Email Verification Failed</title></head>
                <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2>❌ Verification Failed</h2>
                    <p>Invalid or expired verification code.</p>
                    <p><a href="http://localhost:8000">Return to LUXE</a></p>
                </body>
                </html>
            `);
        }

        const user = users[userEmail];

        // Mark email as verified
        user.verified = true;
        delete user.verificationCode; // Remove the code
        saveUsers(users); // Persist changes

        res.send(`
            <html>
            <head><title>Email Verified Successfully!</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f9f9f9;">
                <div style="max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #D4AF37;">✅ Email Verified Successfully!</h2>
                    <p style="font-size: 18px; margin: 20px 0;">Welcome to LUXE Premium E-Commerce, ${user.name}!</p>
                    <p>Your email address has been verified. Redirecting you to login...</p>
                    <br>
                    <a href="http://localhost:8000?loginnow=true" style="background-color: #D4AF37; color: #0A0A0A; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Click here if not redirected</a>
                </div>
                <script>
                    setTimeout(() => {
                        window.location.href = 'http://localhost:8000?loginnow=true';
                    }, 2000);
                </script>
            </body>
            </html>
        `);

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).send(`
            <html>
            <head><title>Verification Error</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2>❌ Verification Error</h2>
                <p>An error occurred during verification. Please try again.</p>
                <p><a href="http://localhost:8000">Return to LUXE</a></p>
            </body>
            </html>
        `);
    }
});

// Resend verification email
app.post('/api/resend-verification', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email is required' 
            });
        }

        const user = users[email];

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'User not found' 
            });
        }

        if (user.verified) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email is already verified' 
            });
        }

        // Send verification email
        const emailSent = await sendVerificationEmail(email, user.verificationCode);

        if (emailSent) {
            res.json({ 
                success: true, 
                message: 'Verification email sent successfully'
            });
        } else {
            res.json({ 
                success: true,
                message: 'Resend requested but email service is not available',
                warning: 'Email service not configured'
            });
        }

    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get users (debug endpoint - remove in production)
app.get('/api/debug/users', (req, res) => {
    const debugUsers = {};
    for (const email in users) {
        debugUsers[email] = {
            name: users[email].name,
            verified: users[email].verified,
            createdAt: users[email].createdAt
        };
    }
    res.json(debugUsers);
});

// Place order endpoint
app.post('/api/place-order', async (req, res) => {
    try {
        const order = req.body;

        if (!order || !order.customerEmail || !order.items || !Array.isArray(order.items)) {
            return res.status(400).json({ success: false, error: 'Invalid order payload' });
        }

        // Simple order id and tracking generation
        const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2,8).toUpperCase()}`;
        const trackingNumber = `TRK-${Math.random().toString(36).substring(2,10).toUpperCase()}`;

        const orderRecord = Object.assign({}, order, {
            orderId,
            trackingNumber,
            createdAt: new Date()
        });

        // Save in memory
        orders.push(orderRecord);
        saveOrders(orders); // Persist

        // Attach to user if exists
        if (users[order.customerEmail]) {
            users[order.customerEmail].orders = users[order.customerEmail].orders || [];
            users[order.customerEmail].orders.push(orderRecord);
            saveUsers(users); // Persist
        }

        // Send confirmation email (best-effort)
        try {
            await sendOrderConfirmationEmail(order.customerEmail, orderRecord);
        } catch (e) {
            console.error('Order email send error:', e && e.message ? e.message : e);
        }

        // Send multi-channel notifications (Parallel)
        const notifications = [];
        
        // 1. Customer Notifications
        if (order.customerPhone) {
            notifications.push(sendOrderSMS(order.customerPhone, orderRecord));
            notifications.push(makeOrderCall(order.customerPhone, orderRecord));
            notifications.push(sendOrderWhatsApp(order.customerPhone, orderRecord));
        }
        
        // 2. Admin WhatsApp Notification
        if (process.env.ADMIN_WHATSAPP_NUMBER) {
            console.log(`📢 Sending admin alert to: ${process.env.ADMIN_WHATSAPP_NUMBER}`);
            notifications.push(sendOrderWhatsApp(process.env.ADMIN_WHATSAPP_NUMBER, {
                ...orderRecord,
                customerName: `ADMIN ALERT: ${orderRecord.customerName} placed an order`
            }));
        }

        if (notifications.length > 0) {
            Promise.all(notifications).catch(err => console.error('Notification error:', err));
        }

        res.json({ success: true, order: orderRecord });
    } catch (error) {
        console.error('Place order error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get orders for a user
app.get('/api/orders/:email', (req, res) => {
    try {
        const email = decodeURIComponent(req.params.email);
        if (!email) return res.status(400).json({ success: false, error: 'Email required' });

        const userOrders = (users[email] && users[email].orders) || orders.filter(o => o.customerEmail === email);

        // Return newest first
        userOrders.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({ success: true, orders: userOrders });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Start server
app.listen(PORT, async () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║         LUXE E-Commerce Backend Server Started             ║
╠════════════════════════════════════════════════════════════╣
║  Server running at: http://localhost:${PORT}
║  API Base URL: http://localhost:${PORT}/api
║  Health Check: http://localhost:${PORT}/api/health
╚════════════════════════════════════════════════════════════╝
    `);

    // Initialize Gmail
    await initializeGmailTransporter();

    // Show configuration status
    if (process.env.GMAIL_EMAIL && process.env.GMAIL_APP_PASSWORD) {
        console.log(`✅ Gmail Email: ${process.env.GMAIL_EMAIL}`);
    } else {
        console.log('⚠️  Gmail credentials not configured. See BACKEND_SETUP.md');
    }
});

module.exports = app;
