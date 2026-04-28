# SK Banus Youth Profiling System - Setup Guide

## ✅ Installation Complete!

Your SK Banus Youth Profiling System is now ready to use!

## 🚀 Quick Start

The development server is running at: **http://localhost:5175/**

### Default Access
Since this is a fresh installation, you'll need to register your first user:

1. Open http://localhost:5175/ in your browser
2. Click "Register" or "Get Started"
3. Fill in your details:
   - Full Name
   - Birthdate (must be 15-30 years old for voter eligibility)
   - Street (select from dropdown)
   - Contact Number
   - Email
   - Password
   - Upload a photo (optional)
4. Click "Create Account"

## 📋 Firebase Configuration

Your Firebase project is already configured:
- Project ID: `sk-profiling-ff4cb`
- Authentication: ✅ Enabled
- Firestore: ✅ Ready
- Storage: ✅ Ready

### Important: Set Up Firebase Security Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `sk-profiling-ff4cb`

#### Firestore Rules
1. Navigate to Firestore Database → Rules
2. Copy the contents from `firestore.rules` file in your project
3. Click "Publish"

#### Storage Rules
1. Navigate to Storage → Rules
2. Copy the contents from `storage.rules` file in your project
3. Click "Publish"

## 🎯 Features Overview

### 1. Youth Management (`/youth`)
- Add, edit, view, and delete youth profiles
- Upload profile photos (max 5MB)
- Automatic age calculation
- Voter eligibility tracking (15-30 years)
- Search by name, street, or contact
- Real-time data updates

### 2. Concerns Management (`/concerns`)
- Submit and track community concerns
- Categorize by type: Community Issue, Personal Concern, Suggestion, Complaint
- Priority levels: Low, Medium, High
- Status tracking: Pending, In Progress, Resolved
- Location-based reporting

### 3. Officials Directory (`/officials`)
- View barangay officials
- Contact information
- Photo gallery

### 4. Reports & Analytics (`/reports`)
- Youth distribution by street
- Age distribution analysis
- Voter eligibility statistics
- Concerns analytics
- Monthly trends
- Export to CSV

### 5. Dashboard (`/dashboard`)
- Overview statistics
- Recent concerns
- Quick insights

## 📊 Adding Sample Data

### Add Officials
To populate the Officials page, you need to add data to Firestore:

1. Go to Firebase Console → Firestore Database
2. Create a collection named `officials`
3. Add documents with this structure:
```json
{
  "name": "Juan Dela Cruz",
  "position": "SK Chairperson",
  "contact_number": "09123456789",
  "email": "juan@example.com",
  "photo_url": "",
  "order": 1
}
```

## 🔐 User Roles

The system supports different user roles (stored in `users` collection):
- `youth` - Regular youth members (default for new registrations)
- `staff` - SK staff members
- `officer` - SK officers
- `admin` - Full system access

To change a user's role:
1. Go to Firebase Console → Firestore Database
2. Navigate to `users` collection
3. Find the user document (by user ID)
4. Edit the `role` field

## 🛠️ Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 📱 Testing the Application

### Test Registration Flow
1. Navigate to http://localhost:5175/
2. Click "Register"
3. Fill in all required fields
4. Upload a photo
5. Verify age calculation and voter eligibility status
6. Submit the form

### Test Youth Management
1. Login with your account
2. Go to "Youth" page
3. Click "Add Youth" to add more profiles
4. Test search functionality
5. Test edit and delete operations

### Test Concerns
1. Go to "Concerns" page
2. Click "Add Concern"
3. Fill in concern details
4. Submit and verify it appears in the table
5. Test status updates

### Test Reports
1. Go to "Reports" page
2. Verify charts are displaying data
3. Test CSV export functionality

## 🌐 Deployment

### Deploy to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase in your project:
```bash
firebase init
```
- Select "Hosting"
- Choose your project: `sk-profiling-ff4cb`
- Set public directory to: `dist`
- Configure as single-page app: Yes
- Set up automatic builds: No

4. Build your project:
```bash
npm run build
```

5. Deploy:
```bash
firebase deploy
```

Your app will be live at: `https://sk-profiling-ff4cb.web.app`

## 🔧 Troubleshooting

### Port Already in Use
If port 5173 is in use, Vite will automatically try the next available port (5174, 5175, etc.)

### Firebase Connection Issues
- Verify your `.env` file has the correct Firebase credentials
- Check Firebase Console to ensure services are enabled
- Verify Firestore and Storage rules are published

### Photo Upload Issues
- Ensure file size is under 5MB
- Check Storage rules are properly configured
- Verify Storage bucket exists in Firebase Console

### Authentication Issues
- Check Firebase Authentication is enabled
- Verify Email/Password provider is enabled in Firebase Console

## 📞 Support

For technical issues:
1. Check the browser console for errors
2. Verify Firebase configuration
3. Review Firestore and Storage rules
4. Check network connectivity

## 🎉 You're All Set!

Your SK Banus Youth Profiling System is ready to use. Start by registering your first account and exploring the features!

**Development Server**: http://localhost:5175/
**Firebase Console**: https://console.firebase.google.com/project/sk-profiling-ff4cb
