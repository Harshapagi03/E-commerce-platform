# LUXE E-Commerce Platform - Setup Guide

## Overview
A fully functional, premium e-commerce platform with Google OAuth integration, advanced filtering, sorting, wishlist, and a modern shopping experience.

## Features Included

✅ **User Authentication**
- Google Sign-In (OAuth 2.0)
- Email/Password Login & Registration
- User profile management
- Persistent user sessions

✅ **Shopping Features**
- 8 product categories
- Advanced filtering (category, price range)
- Sorting (featured, price, newest, rating)
- Product quick view modal
- Wishlist with localStorage persistence
- Shopping cart with quantity controls
- Real-time cart updates

✅ **UI/UX Enhancements**
- Toast notifications for all user actions
- Responsive design (mobile, tablet, desktop)
- Smooth animations and transitions
- Modern gradient backgrounds
- Premium styling

✅ **Additional Features**
- Newsletter subscription
- Product ratings and reviews
- Search functionality
- Checkout process
- Order confirmation

---

## Google OAuth Setup (Required)

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Create a new project:
   - Click "Select a Project" at the top
   - Click "NEW PROJECT"
   - Enter project name: "LUXE E-Commerce"
   - Click "CREATE"

### Step 2: Enable Google Sign-In API

1. In the Google Cloud Console search bar, search for "Google+ API"
2. Click "Google+ API" from results
3. Click the "ENABLE" button
4. Wait for it to enable (takes a few seconds)

### Step 3: Create OAuth 2.0 Credentials

1. In the left sidebar, go to **Credentials**
2. Click **"+ CREATE CREDENTIALS"** button
3. Choose **"OAuth client ID"**
4. You'll be asked to configure the OAuth consent screen first:
   - Click **"CONFIGURE CONSENT SCREEN"**
   - Choose **"External"** user type
   - Click **"CREATE"**

### Step 4: Configure OAuth Consent Screen

Fill out the form:
- **App name**: LUXE Premium E-Commerce
- **User support email**: your-email@gmail.com
- **Developer contact**: your-email@gmail.com

Click **"SAVE AND CONTINUE"** through all steps, then click **"BACK TO DASHBOARD"**

### Step 5: Create Web Client ID

1. Go back to **Credentials** page
2. Click **"+ CREATE CREDENTIALS"**
3. Choose **"OAuth client ID"**
4. Select **"Web application"**
5. Give it a name: "LUXE Web Client"
6. Under "Authorized JavaScript origins", add:
   ```
   http://localhost:3000
   http://127.0.0.1:3000
   http://localhost:8000
   http://127.0.0.1:8000
   https://yourdomain.com (when you deploy)
   ```
7. Click **"CREATE"**
8. Copy your **Client ID** - you'll need this!

### Step 6: Update the HTML File

1. Open `index.html`
2. Find this line (around line 16):
   ```javascript
   const GOOGLE_CLIENT_ID = '1234567890-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com';
   ```
3. Replace with your actual Client ID from Step 5:
   ```javascript
   const GOOGLE_CLIENT_ID = '861798902053-sr5e6khbamna287o8abe92u7ngvruudv.apps.googleusercontent.com';
   ```

---

## Running the Website

### Local Development

**Option 1: Using Python** (simplest)
```bash
cd e:\1
python -m http.server 8000
```
Then open: `http://localhost:8000`

**Option 2: Using Node.js**
```bash
npx http-server . -p 8000
```

**Option 3: Using VS Code Live Server**
- Install "Live Server" extension
- Right-click index.html
- Select "Open with Live Server"

### Important Security Note
The Google Sign-In on localhost will work, but for production:
1. You must use HTTPS (not HTTP)
2. Update "Authorized JavaScript origins" in Google Cloud Console
3. Add your production domain

---

## Usage Guide

### For Users

1. **Browse Products**
   - Use category filters (All, Fashion, Accessories, Electronics, Home)
   - Sort by Featured, Price, Newest, or Top Rated
   - Use price range slider to filter

2. **View Product Details**
   - Click "Quick View" button on any product
   - See full details, ratings, and reviews

3. **Add to Wishlist**
   - Click heart icon (♡) on product cards
   - View wishlist via "Wishlist" in navigation
   - Items persist in browser storage

4. **Shopping Cart**
   - Click "Add to Cart" or use Quick View
   - Adjust quantities with +/- buttons
   - Remove items as needed
   - View cart total

5. **Checkout**
   - Must be logged in to checkout
   - Redirects to login if not authenticated
   - Shows confirmation message

6. **Authentication**
   - Click user icon (👤) in top right
   - Choose "Login" or "Register"
   - **Google Sign-In**: Click Google button (once setup)
   - **Email Auth**: Use email/password form

7. **Newsletter**
   - Scroll to bottom of page
   - Enter email in newsletter form
   - Click "Subscribe"

---

## Project Structure

```
index.html          - Main file (complete e-commerce site)
SETUP_GUIDE.md      - This file
```

---

## Customization

### Change Store Name
Find `<div class="logo">LUXE</div>` and replace with your store name

### Change Colors
In the `<style>` section, modify CSS variables:
```css
:root {
    --primary: #0A0A0A;      /* Main black */
    --accent: #D4AF37;       /* Gold accent */
    --text: #2C2C2C;         /* Text color */
    --light: #FAFAF8;        /* Light background */
}
```

### Add More Products
In the JavaScript `products` array, add:
```javascript
{
    id: 9,
    title: "Product Name",
    category: "fashion",
    price: 99.99,
    image: "image-url",
    description: "Product description",
    badge: "New",
    rating: 4.5,
    reviews: 100
}
```

### Customize Hero Section
Find `<section class="hero" id="home">` and modify:
- Heading text
- Description text
- Background image URL

---

## Browser Support

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Troubleshooting

### Google Sign-In Button Not Appearing
- Check that Google Client ID is correctly set
- Verify domain is in "Authorized JavaScript origins"
- Check browser console for errors (F12)

### Cart Not Persisting
- Cart data is stored in browser memory
- Refresh page = cart clears (intentional)
- Use wishlist for persistent items

### Products Not Displaying
- Check browser console for JavaScript errors
- Ensure image URLs are accessible
- Try different browser

### Login Not Working
- Must enter both email and password for email auth
- Google Sign-In requires proper setup (see Setup Guide)
- Check browser console for errors

---

## Production Deployment

### Before Going Live

1. **Update Google OAuth**
   - Add production domain to authorized origins
   - Test with production domain

2. **Enable HTTPS**
   - Google Sign-In requires HTTPS
   - Use Let's Encrypt or similar for free SSL

3. **Security**
   - Never expose Client ID in public
   - Store sensitive data server-side
   - Implement backend authentication
   - Use secure JWT tokens

4. **Performance**
   - Optimize images
   - Minify CSS/JS
   - Enable gzip compression
   - Add CDN for static files

5. **Testing**
   - Test on multiple browsers
   - Test mobile responsiveness
   - Test Google Sign-In flow
   - Test checkout process

---

## API Integration (Optional)

For a complete solution, integrate with:

- **Payment Processing**: Stripe, PayPal
- **Shipping**: EasyPost, FedEx API
- **Email Service**: SendGrid, AWS SES
- **Database**: Firebase, MongoDB, PostgreSQL
- **Storage**: AWS S3, Google Cloud Storage

---

## Support & Updates

For issues or questions:
1. Check browser console (F12) for errors
2. Clear browser cache
3. Try incognito/private mode
4. Check Google Cloud Console for API issues

---

## License

This project is provided as-is for educational and commercial use.

---

**Version**: 1.0  
**Last Updated**: February 2026  
**Created for**: LUXE Premium E-Commerce Platform
