# SK Banus Youth Profiling System

A comprehensive web-based application for profiling and managing the youth of Barangay Banus through the Sangguniang Kabataan (SK). Built with React, Firebase, and Tailwind CSS.

## Features

### 🎯 Youth Management
- Complete youth database with profile photos
- Automatic age calculation from birthdate
- Voter eligibility tracking (ages 15-30)
- Street-based organization (7 streets in Barangay Banus)
- Real-time data synchronization

### 📢 Concerns Management
- Direct communication channel between youth and SK officials
- Categorized concerns (Community Issue, Personal Concern, Suggestion, Complaint)
- Priority levels (Low, Medium, High)
- Status tracking (Pending, In Progress, Resolved)
- Location-based concern reporting

### 👥 Officials Directory
- Card-based display of barangay officials
- Contact information and positions
- Photo gallery of local leaders

### 📊 Reports & Analytics
- Youth distribution by street (Bar Chart)
- Age distribution analysis (Pie Chart)
- Voter eligibility ratio (Pie Chart)
- Concerns by type (Bar Chart)
- Monthly concern trends (Line Chart)
- CSV export functionality

## Tech Stack

- **Frontend**: React 18 with Vite
- **Routing**: React Router DOM v6
- **Database**: Firebase Firestore (real-time)
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage (photo uploads)
- **Styling**: Tailwind CSS v3
- **UI Components**: 
  - React Data Table Component
  - React Icons (FaIcons)
  - React Hot Toast (notifications)
  - Recharts (data visualization)
- **State Management**: React Hooks (useState, useEffect, useMemo)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd deployment-k
```

2. Install dependencies:
```bash
npm install
```

3. The Firebase configuration is already set up in `.env` file. If you need to change it, update the values in `.env`:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## Firebase Setup

### Firestore Collections

The application uses the following Firestore collections:

#### `youth_profiles`
```javascript
{
  youth_id: string,
  full_name: string,
  birthdate: string,
  age: number,
  street: string,
  contact_number: string,
  email: string,
  photo_url: string,
  voter_eligible: boolean,
  registration_date: string,
  created_at: timestamp,
  updated_at: timestamp
}
```

#### `concerns`
```javascript
{
  concern_id: string,
  youth_id: string,
  youth_name: string,
  concern_type: string,
  concern_details: string,
  priority: string,
  status: string,
  date_reported: string,
  location: string,
  created_at: timestamp,
  updated_at: timestamp
}
```

#### `officials`
```javascript
{
  official_id: string,
  name: string,
  position: string,
  photo_url: string,
  contact_number: string,
  email: string,
  order: number
}
```

#### `users`
```javascript
{
  full_name: string,
  email: string,
  role: string,
  created_at: timestamp
}
```

### Firebase Storage Structure
```
youth_photos/
├── {user_id}_profile.jpg
```

### Firestore Security Rules

Add these rules to your Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Youth profiles collection
    match /youth_profiles/{profileId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null;
    }
    
    // Concerns collection
    match /concerns/{concernId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null;
    }
    
    // Officials collection
    match /officials/{officialId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### Firebase Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /youth_photos/{userId}_{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.resource.size < 5 * 1024 * 1024;
    }
  }
}
```

## Project Structure

```
src/
├── components/
│   ├── Layout.jsx          # Main layout with navigation
│   └── Modal.jsx           # Reusable modal components
├── lib/
│   ├── firebase.js         # Firebase configuration
│   └── useAuth.js          # Authentication hook
├── pages/
│   ├── Landing.jsx         # Landing page
│   ├── Login.jsx           # Login page
│   ├── Register.jsx        # Registration with photo upload
│   ├── Dashboard.jsx       # Dashboard with stats
│   ├── YouthManagement.jsx # Youth CRUD operations
│   ├── ConcernsManagement.jsx # Concerns CRUD operations
│   ├── Officials.jsx       # Officials directory
│   └── Reports.jsx         # Analytics and reports
├── App.jsx                 # Main app with routing
├── main.jsx               # Entry point
└── index.css              # Tailwind CSS imports
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Features Implementation

### Real-time Updates
All data tables use Firestore's `onSnapshot` listeners for real-time synchronization.

### Photo Upload
- Maximum file size: 5MB
- Supported formats: All image types
- Storage path: `youth_photos/{userId}_profile.jpg`
- Preview before upload

### Voter Eligibility
- Automatic calculation based on age (15-30 years)
- Visual indicators (badges)
- Real-time validation during registration

### Street Dropdown
Fixed options to ensure data consistency:
- Masunurin
- Ilang-Ilang
- Linao
- Kaligtasan I
- Kaligtasan II
- Sampaguita
- Palayan

### Performance Optimizations
- Memoized table columns with `useMemo`
- Memoized filtered data
- Memoized custom styles
- Optimized re-renders

## User Roles

- **Youth**: Can view their profile and submit concerns
- **Staff**: Can manage youth profiles and concerns
- **Admin**: Full access to all features

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is developed for Barangay Banus Sangguniang Kabataan.

## Support

For issues or questions, please contact the SK Banus administration.
