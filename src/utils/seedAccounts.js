import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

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

export const seedDefaultAccounts = async () => {
  const results = {
    success: [],
    failed: []
  };

  for (const account of defaultAccounts) {
    try {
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

      results.success.push({
        email: account.email,
        role: account.role,
        name: account.full_name
      });

      console.log(`✅ Created account: ${account.email} (${account.role})`);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`⚠️ Account already exists: ${account.email}`);
        results.failed.push({
          email: account.email,
          error: 'Already exists'
        });
      } else {
        console.error(`❌ Failed to create ${account.email}:`, error.message);
        results.failed.push({
          email: account.email,
          error: error.message
        });
      }
    }
  }

  return results;
};

export const getDefaultCredentials = () => {
  return defaultAccounts.map(acc => ({
    email: acc.email,
    password: acc.password,
    role: acc.role,
    name: acc.full_name
  }));
};
