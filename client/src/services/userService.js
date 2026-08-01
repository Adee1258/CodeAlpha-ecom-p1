/**
 * services/userService.js — Firebase Firestore Users
 */
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

const ok  = (data)    => Promise.resolve({ data });
const err = (message) => Promise.reject({ response: { data: { message } } });

const userService = {

  getAllUsers: async ({ page = 1, limit: lim = 20, search = '', role = '' } = {}) => {
    try {
      const snap  = await getDocs(collection(db, 'users'));
      let users   = snap.docs.map(d => ({ ...d.data(), _id: d.id }));

      if (search) {
        const q = search.toLowerCase();
        users   = users.filter(u =>
          u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
        );
      }
      if (role) users = users.filter(u => u.role === role);

      const total  = users.length;
      const start  = (page - 1) * lim;
      const paged  = users.slice(start, start + lim);
      return ok({ users: paged, total, page, pages: Math.ceil(total / lim) || 1 });
    } catch (e) {
      return ok({ users: [], total: 0, page: 1, pages: 1 });
    }
  },

  updateUser: async (id, updates) => {
    try {
      await updateDoc(doc(db, 'users', id), updates);
      return ok({ success: true });
    } catch (e) { return err(e.message); }
  },

  deleteUser: async (id) => {
    try {
      await deleteDoc(doc(db, 'users', id));
      return ok({ success: true });
    } catch (e) { return err(e.message); }
  },
};

export default userService;
