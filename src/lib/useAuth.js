import { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const userDataCache = useRef(null); // Cache to prevent flickering

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Use cached data immediately if available for same user
        if (userDataCache.current?.id === firebaseUser.uid) {
          setUserData(userDataCache.current);
        }
        
        // Fetch user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = { id: userDoc.id, ...userDoc.data() };
            userDataCache.current = data; // Cache the data
            setUserData(data);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Keep cached data on error
          if (userDataCache.current?.id === firebaseUser.uid) {
            setUserData(userDataCache.current);
          }
        }
      } else {
        setUser(null);
        setUserData(null);
        userDataCache.current = null; // Clear cache on logout
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, userData, loading };
};
