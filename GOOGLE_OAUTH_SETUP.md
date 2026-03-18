# Google OAuth Setup Guide - LUXE E-Commerce

## ⚠️ Current Status
The website currently uses **Demo credentials for email/password login**.
Google Sign-In requires proper configuration to work.

---

## 📧 Demo Login Credentials (For Testing)

Use these credentials to test the login system:

```
Email:    test@gmail.com
Password: Password123
```

Or register with your own email (registration works for all emails with proper validation).

---

## 🔐 Complete Google OAuth 2.0 Setup

### Step 1: Create Google Cloud Project

1. Go to **[Google Cloud Console](https://console.cloud.google.com/)**
2. Sign in with your Google Account
3. In the top-left, click **Select a Project** → **NEW PROJECT**
4. Enter project name: `LUXE E-Commerce Platform`
5. Click **CREATE**
6. Wait for the project to be created (30 seconds)

---

### Step 2: Enable Google+ API

1. In the search bar at the top, type: `Google+ API`
2. Click on **Google+ API** from the results
3. Click the **ENABLE** button
4. Wait for it to enable

---

### Step 3: Create OAuth 2.0 Client ID Credentials

1. In the **Google Cloud Console**, go to **Credentials** (left sidebar)
2. Click **+ CREATE CREDENTIALS** button
3. Choose **OAuth client ID**
4. You'll see a dialog to configure consent screen first - click **CONFIGURE CONSENT SCREEN**

---

### Step 4: Configure OAuth Consent Screen

1. Select **External** user type
2. Click **CREATE**
3. Fill out the form:
   - **App name**: `LUXE Premium E-Commerce`
   - **User support email**: your-email@gmail.com
   - **Developer contact information**: your-email@gmail.com
4. Click **SAVE AND CONTINUE**
5. Skip through Scopes, Test Users, and Summary sections
6. Click **BACK TO DASHBOARD**

---

### Step 5: Create Web Application Client ID

1. Go back to **Credentials** page
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Select **Web application** as the application type
4. Give it a name: `LUXE Web Client`
5. Under **Authorized JavaScript origins**, click **+ ADD URI** and add:
   ```
   http://localhost:3000
   http://localhost:8000
   http://127.0.0.1:3000
   http://127.0.0.1:8000
   ```
   *(For production, add your domain: `https://yourdomain.com`)*

6. Click **CREATE**
7. **Copy your Client ID** (you'll need this in the next step)

---

### Step 6: Update Your Website Code

1. Open `index.html` in a text editor
2. Find this line (around line 1721):
   ```javascript
   const GOOGLE_CLIENT_ID = '1234567890-abc123def456ghi789jkl.apps.googleusercontent.com';
   ```

3. Replace it with your actual Client ID:
   ```javascript
   const GOOGLE_CLIENT_ID = '861798902053-sr5e6khbamna287o8abe92u7ngvruudv.apps.googleusercontent.com';
   ```

4. Save the file
5. Reload the website in your browser

---

## 🚀 Test Google Sign-In

1. Open your website
2. Click the **User Icon (👤)** in the top right
3. Click **Login**
4. You should see a **"Sign in with Google"** button
5. Click it and follow Google's login flow
6. You'll be automatically logged in

---

## ❌ Troubleshooting

### Problem: "Google Sign-In button not showing"

**Solution**: 
- Check that you replaced the Client ID correctly
- Check browser console for errors (Press F12)
- Make sure you're on `http://localhost:8000` (not another port)

### Problem: "Error message when clicking Google Sign-In"

**Solution**:
- Check Google Cloud Console for errors
- Verify localhost is in "Authorized JavaScript origins"
- Clear browser cache and reload

### Problem: "Email not verified error"

**Solution**:
- Make sure your Google account email is verified
- Check Google Account settings → Security

### Problem: Still showing demo credentials message

**Solution**:
- You haven't updated the Client ID yet
- Check line 1721 in index.html
- Make sure you saved the file
- Hard refresh browser (Ctrl+Shift+R)

---

## ✅ How the Authentication Works

### Email/Password Login
1. Enter email and password
2. System validates format (email must have @, password 6+ chars)
3. Checks against registered users
4. Logs in successfully if credentials match

### Google Sign-In
1. Click "Sign in with Google" button
2. Google's popup opens
3. You sign in with your Google account
4. Google verifies your identity
5. Website receives your verified email and name
6. You're automatically logged in

---

## 🔒 Security Notes

### For Development
- Demo credentials are fine for testing
- Email validation is basic (check format only)
- No backend verification

### For Production
1. **Never store passwords in frontend**
2. **Verify Google tokens on your backend**
3. Use HTTPS (required for Google Sign-In in production)
4. Implement proper password hashing
5. Add email verification flow
6. Use secure session management

---

## 📝 Example Frontend Code

The website already includes proper Google Sign-In code:

```javascript
// Configuration
const GOOGLE_CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com';

// Initialization
window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleSignIn
});

// Handle response
function handleGoogleSignIn(response) {
    // Decode JWT token
    // Create user session
    // Redirect to dashboard
}
```

---

## 🎯 Next Steps

1. ✅ Complete the Google OAuth setup above
2. ✅ Test Google Sign-In with your account
3. ✅ Test email/password login with demo credentials
4. ✅ Create an account with your email
5. ✅ Test wishlist, cart, and checkout

---

## 📞 Support

If you have issues:

1. Check the troubleshooting section above
2. Check browser console for error messages (F12)
3. Verify all steps were completed
4. Check Google Cloud Console for API errors

---

## 🔗 Useful Links

- [Google Cloud Console](https://console.cloud.google.com/)
- [Google Sign-In Documentation](https://developers.google.com/identity/protocols/oauth2)
- [OAuth 2.0 Guide](https://oauth.net/2/)

---

**Version**: 1.0  
**Last Updated**: February 2026  
**For**: LUXE Premium E-Commerce Platform
