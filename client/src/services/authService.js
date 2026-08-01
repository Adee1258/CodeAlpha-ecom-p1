/**
 * services/authService.js — Firebase Auth + Firestore
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import {
  doc, setDoc, getDoc, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const ok  = (data)    => Promise.resolve({ data });
const err = (message) => Promise.reject({ response: { data: { message } } });

const authService = {

  // ── Register ──────────────────────────────────────────────────────────────
  register: async ({ name, email, password }) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });

      // Admin email check
      const isAdmin = email.toLowerCase() === 'admin@ecomstore.com';

      const userData = {
        _id:       cred.user.uid,
        name,
        email:     email.toLowerCase(),
        role:      isAdmin ? 'admin' : 'customer',
        avatar:    { url: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${isAdmin ? '7c3aed' : '6366f1'}&color=fff&bold=true` },
        phone:     '',
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), userData);

      const token = await cred.user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.setItem('uid', cred.user.uid);

      return ok({ user: { ...userData, createdAt: new Date().toISOString() }, token });
    } catch (e) {
      const msg = e.code === 'auth/email-already-in-use' ? 'Email already registered'
                : e.code === 'auth/weak-password'        ? 'Password too weak (min 6 chars)'
                : e.message;
      return err(msg);
    }
  },

  // ── Login ─────────────────────────────────────────────────────────────────
  login: async ({ email, password }) => {
    try {
      const cred  = await signInWithEmailAndPassword(auth, email, password);
      const token = await cred.user.getIdToken();

      // Get user data from Firestore
      const snap  = await getDoc(doc(db, 'users', cred.user.uid));
      let userData;

      if (snap.exists()) {
        userData = { ...snap.data(), _id: cred.user.uid };
      } else {
        // Fallback if Firestore doc missing
        userData = {
          _id:    cred.user.uid,
          name:   cred.user.displayName || 'User',
          email:  cred.user.email,
          role:   'customer',
          avatar: { url: `https://ui-avatars.com/api/?name=${encodeURIComponent(cred.user.displayName||'U')}&background=6366f1&color=fff&bold=true` },
        };
        await setDoc(doc(db, 'users', cred.user.uid), userData);
      }

      localStorage.setItem('token', token);
      localStorage.setItem('uid', cred.user.uid);

      return ok({ user: userData, token });
    } catch (e) {
      const msg = e.code === 'auth/user-not-found'  ? 'No account found with this email'
                : e.code === 'auth/wrong-password'   ? 'Incorrect password'
                : e.code === 'auth/invalid-credential' ? 'Invalid email or password'
                : e.message;
      return err(msg);
    }
  },

  // ── Get Me ────────────────────────────────────────────────────────────────
  getMe: async () => {
    const uid = localStorage.getItem('uid');
    if (!uid) return err('Not authenticated');
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (!snap.exists()) return err('User not found');
      return ok({ user: { ...snap.data(), _id: uid } });
    } catch (e) {
      return err(e.message);
    }
  },

  // ── Update Profile ────────────────────────────────────────────────────────
  updateProfile: async (updates) => {
    const uid = localStorage.getItem('uid');
    if (!uid) return err('Not authenticated');
    try {
      await updateDoc(doc(db, 'users', uid), updates);
      const snap = await getDoc(doc(db, 'users', uid));
      return ok({ user: { ...snap.data(), _id: uid } });
    } catch (e) {
      return err(e.message);
    }
  },

  // ── Google Login ──────────────────────────────────────────────────────────
  loginWithGoogle: async () => {
    try {
      const provider = new GoogleAuthProvider();
      const cred     = await signInWithPopup(auth, provider);
      const token    = await cred.user.getIdToken();

      // Check if user exists in Firestore
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      let userData;

      if (snap.exists()) {
        userData = { ...snap.data(), _id: cred.user.uid };
      } else {
        // New Google user — save to Firestore
        userData = {
          _id:       cred.user.uid,
          name:      cred.user.displayName || 'User',
          email:     cred.user.email,
          role:      'customer',
          avatar:    { url: cred.user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(cred.user.displayName||'U')}&background=6366f1&color=fff&bold=true` },
          phone:     '',
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', cred.user.uid), userData);
        userData.createdAt = new Date().toISOString();
      }

      localStorage.setItem('token', token);
      localStorage.setItem('uid', cred.user.uid);

      return ok({ user: userData, token });
    } catch (e) {
      const msg = e.code === 'auth/popup-closed-by-user' ? 'Login cancelled'
                : e.code === 'auth/popup-blocked'        ? 'Popup blocked — allow popups for this site'
                : e.message;
      return err(msg);
    }
  },

  // ── Logout ────────────────────────────────────────────────────────────────
  logout: async () => {
    await signOut(auth);
    localStorage.removeItem('token');
    localStorage.removeItem('uid');
  },
};

export default authService;
