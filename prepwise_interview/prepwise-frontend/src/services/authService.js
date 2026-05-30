import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../utils/firebase';

export const authService = {
  async signUp(email, password, userData = {}) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        name: userData.name || '',
        role: userData.role || 'student',
        createdAt: new Date().toISOString(),
        ...userData
      });

      const token = await user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.uid);
      localStorage.setItem('userRole', userData.role || 'student');

      return { user, token, role: userData.role || 'student' };
    } catch (error) {
      throw error;
    }
  },

  async login(email, password, selectedRole = null) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Get user data from Firestore to check role
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        throw new Error('User profile not found');
      }

      const userData = userDoc.data();
      const userRole = userData.role || 'student';

      // Verify role matches if provided
      if (selectedRole && userRole !== selectedRole) {
        throw new Error(`Invalid role. Your account is registered as ${userRole}`);
      }

      const token = await user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.uid);
      localStorage.setItem('userRole', userRole);

      return { user, token, role: userRole };
    } catch (error) {
      throw error;
    }
  },

  async signInWithGoogle(userData = {}) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Save user data to Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          name: user.displayName || '',
          photoURL: user.photoURL || '',
          role: userData.role || 'student',
          createdAt: new Date().toISOString(),
          ...userData
        });
      } else {
        // Update role if provided and user exists
        if (userData.role) {
          const existingData = userDoc.data();
          if (existingData.role !== userData.role) {
            await setDoc(doc(db, 'users', user.uid), {
              ...existingData,
              role: userData.role
            }, { merge: true });
          }
        }
      }

      const finalUserDoc = await getDoc(doc(db, 'users', user.uid));
      const finalUserData = finalUserDoc.data();
      const userRole = finalUserData?.role || userData.role || 'student';

      const token = await user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.uid);
      localStorage.setItem('userRole', userRole);

      return { user, token, role: userRole };
    } catch (error) {
      throw error;
    }
  },

  async logout() {
    try {
      await signOut(auth);
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('userRole');
    } catch (error) {
      throw error;
    }
  },

  getCurrentUser() {
    return auth.currentUser;
  },

  onAuthChange(callback) {
    return onAuthStateChanged(auth, callback);
  },

  async getToken() {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  },

  async getUserRole() {
    const user = auth.currentUser;
    if (!user) {
      // No authenticated user - return null instead of checking localStorage
      return null;
    }
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        return userDoc.data().role || 'student';
      }
      // If user exists but doc doesn't, return from localStorage as fallback
      return localStorage.getItem('userRole') || 'student';
    } catch (error) {
      console.error('Error getting user role:', error);
      // Fallback to localStorage only if user is authenticated
      return localStorage.getItem('userRole') || null;
    }
  }
};
