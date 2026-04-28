// Seed Script for SK Banus Youth Portal
// Run this with: node seed.js

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBYTVkKfqwDn_Ydq-JBCKMU0A0mv9Mtt0s",
  authDomain: "sk-profiling-ff4cb.firebaseapp.com",
  projectId: "sk-profiling-ff4cb",
  storageBucket: "sk-profiling-ff4cb.firebasestorage.app",
  messagingSenderId: "369640765175",
  appId: "1:369640765175:web:fb54a4343cd8404e4905f2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const defaultAccounts = [
  {
    email: 'admin@skbanus.com',
    password: 'admin123456',
    full_name: 'Admin User',
    role: 'admin',
    birthdate: '2000-01-15',
    age: 26,
    street: 'Masunurin',
    contact_number: '09123456789',
    voter_eligible: true
  },
  {
    email: 'staff@skbanus.com',
    password: 'staff123456',
    full_name: 'Staff Member',
    role: 'staff',
    birthdate: '2001-05-20',
    age: 25,
    street: 'Ilang-Ilang',
    contact_number: '09234567890',
    voter_eligible: true
  },
  {
    email: 'officer@skbanus.com',
    password: 'officer123456',
    full_name: 'SK Officer',
    role: 'officer',
    birthdate: '2002-08-10',
    age: 24,
    street: 'Linao',
    contact_number: '09345678901',
    voter_eligible: true
  },
  {
    email: 'youth@skbanus.com',
    password: 'youth123456',
    full_name: 'Youth Member',
    role: 'youth',
    birthdate: '2005-03-25',
    age: 21,
    street: 'Kaligtasan I',
    contact_number: '09456789012',
    voter_eligible: true
  }
];

async function seedAccounts() {
  console.log('🌱 Starting to seed default accounts...\n');
  
  let successCount = 0;
  let failCount = 0;

  for (const account of defaultAccounts) {
    try {
      console.log(`Creating: ${account.email}...`);
      
      // Create authentication account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        account.email,
        account.password
      );
      const user = userCredential.user;

      // Create user document
      await setDoc(doc(db, 'users', user.uid), {
        full_name: account.full_name,
        email: account.email,
        role: account.role,
        created_at: serverTimestamp()
      });

      // Create youth profile
      await setDoc(doc(db, 'youth_profiles', user.uid), {
        full_name: account.full_name,
        email: account.email,
        birthdate: account.birthdate,
        age: account.age,
        street: account.street,
        contact_number: account.contact_number,
        photo_url: '',
        voter_eligible: account.voter_eligible,
        registration_date: new Date().toISOString().split('T')[0],
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });

      console.log(`✅ SUCCESS: ${account.email} (${account.role})\n`);
      successCount++;
      
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`⚠️  SKIPPED: ${account.email} (already exists)\n`);
      } else {
        console.error(`❌ FAILED: ${account.email} - ${error.message}\n`);
      }
      failCount++;
    }
  }

  console.log('═══════════════════════════════════════');
  console.log(`✅ Successfully created: ${successCount} accounts`);
  console.log(`⚠️  Skipped/Failed: ${failCount} accounts`);
  console.log('═══════════════════════════════════════\n');
  
  if (successCount > 0) {
    console.log('🎉 Default accounts are ready!\n');
    console.log('Login credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    defaultAccounts.forEach(acc => {
      console.log(`${acc.role.toUpperCase().padEnd(8)} | ${acc.email.padEnd(25)} | ${acc.password}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('👉 Go to http://localhost:5175/ and login!');
  }
  
  process.exit(0);
}

// Run the seed function
seedAccounts().catch(error => {
  console.error('❌ Seed script failed:', error);
  process.exit(1);
});
