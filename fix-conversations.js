// Script to fix conversation usernames
// Run this with: node fix-conversations.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function fixConversations() {
  console.log('Starting to fix conversations...\n');

  try {
    // Get all conversations
    const conversationsSnapshot = await getDocs(collection(db, 'conversations'));
    console.log(`Found ${conversationsSnapshot.size} conversations\n`);

    let updated = 0;
    let failed = 0;

    for (const convoDoc of conversationsSnapshot.docs) {
      const convoData = convoDoc.data();
      const userId = convoData.userId;

      console.log(`Processing conversation ${convoDoc.id} for userId: ${userId}`);

      try {
        let userName = null;

        // Try youth_profiles first
        const youthDoc = await getDoc(doc(db, 'youth_profiles', userId));
        if (youthDoc.exists()) {
          const userData = youthDoc.data();
          userName = userData.full_name || userData.email;
          console.log(`  Found in youth_profiles: ${userName}`);
        } else {
          // Try users collection
          const userDoc = await getDoc(doc(db, 'users', userId));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            userName = userData.full_name || userData.email;
            console.log(`  Found in users: ${userName}`);
          } else {
            console.log(`  ❌ User not found in any collection`);
            failed++;
            continue;
          }
        }

        if (userName) {
          // Update conversation with userName
          await updateDoc(doc(db, 'conversations', convoDoc.id), {
            userName: userName
          });
          console.log(`  ✅ Updated conversation with userName: ${userName}\n`);
          updated++;
        }
      } catch (error) {
        console.error(`  ❌ Error processing conversation ${convoDoc.id}:`, error.message);
        failed++;
      }
    }

    console.log('\n=== Summary ===');
    console.log(`Total conversations: ${conversationsSnapshot.size}`);
    console.log(`Successfully updated: ${updated}`);
    console.log(`Failed: ${failed}`);
    console.log('\nDone! Refresh your Messages page to see the updated names.');

  } catch (error) {
    console.error('Error fixing conversations:', error);
  }

  process.exit(0);
}

fixConversations();
