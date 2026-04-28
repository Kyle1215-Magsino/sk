# Default Test Accounts

## 🚀 Quick Setup

Visit **http://localhost:5175/seed** to automatically create default test accounts.

## 📋 Default Credentials

After running the seed script, you can login with any of these accounts:

### 1. Admin Account (Full Access)
- **Email**: `admin@skbanus.com`
- **Password**: `admin123456`
- **Role**: Admin
- **Name**: Admin User
- **Access**: Full system access, can manage all features

### 2. Staff Account
- **Email**: `staff@skbanus.com`
- **Password**: `staff123456`
- **Role**: Staff
- **Name**: Staff Member
- **Access**: Can manage youth profiles and concerns

### 3. Officer Account
- **Email**: `officer@skbanus.com`
- **Password**: `officer123456`
- **Role**: Officer
- **Name**: SK Officer
- **Access**: Can manage youth profiles and concerns

### 4. Youth Account (Regular User)
- **Email**: `youth@skbanus.com`
- **Password**: `youth123456`
- **Role**: Youth
- **Name**: Youth Member
- **Access**: Can view own profile and submit concerns

## 🎯 How to Use

### Method 1: Automatic Seed (Recommended)
1. Go to **http://localhost:5175/seed**
2. Click "Create Default Accounts" button
3. Wait for accounts to be created
4. Go back to home and login with any credentials above

### Method 2: Manual Registration
1. Go to **http://localhost:5175/**
2. Click "Register"
3. Fill in the form with your details
4. Create your own account

## 🔐 Recommended Login

For testing all features, use the **Admin account**:
```
Email: admin@skbanus.com
Password: admin123456
```

## 📝 Notes

- All accounts are created with voter eligibility (ages 15-30)
- All accounts have complete profiles in the youth_profiles collection
- If accounts already exist, the seed script will skip them
- You can run the seed script multiple times safely

## 🛠️ Troubleshooting

### "Email already in use" error
- This means the accounts are already created
- Just use the credentials above to login

### "Configuration not found" error
- Make sure Firebase Authentication is enabled
- Check FIREBASE_SETUP_CHECKLIST.md for setup steps

### Can't access seed page
- Make sure dev server is running: `npm run dev`
- Navigate to: http://localhost:5175/seed

## 🎉 After Login

Once logged in with admin account, you can:
- ✅ View dashboard with statistics
- ✅ Manage youth profiles
- ✅ Handle concerns
- ✅ View officials directory
- ✅ Generate reports and analytics
- ✅ Export data to CSV

---

**Quick Link**: http://localhost:5175/seed
