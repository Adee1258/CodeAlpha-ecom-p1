/**
 * services/orderService.js — Firebase Firestore Orders
 */
import {
  collection, doc, addDoc, getDoc, getDocs,
  updateDoc, query, where, orderBy, limit,
  startAfter, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const ok  = (data)    => Promise.resolve({ data });
const err = (message) => Promise.reject({ response: { data: { message } } });

const getUid = () => localStorage.getItem('uid');

const orderService = {

  // ── Create Order ──────────────────────────────────────────────────────────
  createOrder: async (orderData) => {
    const uid = getUid();
    if (!uid) return err('Please login first');
    try {
      const order = {
        orderNumber:     'ORD-' + Math.random().toString(36).substr(2,8).toUpperCase(),
        user:            uid,
        items:           orderData.items.map(i => ({
          name:     i.product?.name     || 'Product',
          image:    i.product?.images?.[0]?.url || '',
          price:    i.product?.discountPrice > 0 && i.product?.discountPrice < i.product?.price
                      ? i.product.discountPrice : i.product?.price || 0,
          quantity: i.quantity,
          variant:  i.variant || '',
        })),
        shippingAddress: orderData.shippingAddress,
        paymentMethod:   orderData.paymentMethod || 'cod',
        notes:           orderData.notes         || '',
        itemsPrice:      orderData.itemsPrice    || 0,
        shippingPrice:   orderData.shippingPrice || 0,
        taxPrice:        orderData.taxPrice      || 0,
        totalPrice:      orderData.totalPrice    || 0,
        status:          'pending',
        isPaid:          false,
        createdAt:       serverTimestamp(),
        updatedAt:       serverTimestamp(),
      };

      const ref = await addDoc(collection(db, 'orders'), order);
      return ok({ order: { ...order, _id: ref.id, createdAt: new Date().toISOString() } });
    } catch (e) {
      return err(e.message);
    }
  },

  // ── My Orders ─────────────────────────────────────────────────────────────
  getMyOrders: async ({ page = 1, limit: lim = 10 } = {}) => {
    const uid = getUid();
    if (!uid) return ok({ orders: [], total: 0, page: 1, pages: 1 });
    try {
      const q    = query(collection(db, 'orders'), where('user', '==', uid));
      const snap = await getDocs(q);
      const all  = snap.docs
        .map(d => ({ ...d.data(), _id: d.id, createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const start  = (page - 1) * lim;
      const orders = all.slice(start, start + lim);
      return ok({ orders, total: all.length, page, pages: Math.ceil(all.length / lim) || 1 });
    } catch (e) {
      return ok({ orders: [], total: 0, page: 1, pages: 1 });
    }
  },

  // ── Get Single Order ──────────────────────────────────────────────────────
  getOrder: async (id) => {
    try {
      const snap = await getDoc(doc(db, 'orders', id));
      if (!snap.exists()) return err('Order not found');
      const order = { ...snap.data(), _id: snap.id, createdAt: snap.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString() };
      return ok({ order });
    } catch (e) {
      return err(e.message);
    }
  },

  // ── Cancel Order ──────────────────────────────────────────────────────────
  cancelOrder: async (id) => {
    try {
      const snap = await getDoc(doc(db, 'orders', id));
      if (!snap.exists()) return err('Order not found');
      if (!['pending','confirmed'].includes(snap.data().status)) {
        return err('Order cannot be cancelled at this stage');
      }
      await updateDoc(doc(db, 'orders', id), { status: 'cancelled', updatedAt: serverTimestamp() });
      const updated = await getDoc(doc(db, 'orders', id));
      return ok({ order: { ...updated.data(), _id: id } });
    } catch (e) {
      return err(e.message);
    }
  },

  // ── Admin: All Orders ─────────────────────────────────────────────────────
  getAllOrders: async ({ page = 1, limit: lim = 10 } = {}) => {
    try {
      const q    = query(collection(db, 'orders'));
      const snap = await getDocs(q);
      const all  = snap.docs
        .map(d => ({ ...d.data(), _id: d.id, createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const start  = (page - 1) * lim;
      const orders = all.slice(start, start + lim);
      return ok({ orders, total: all.length, page, pages: Math.ceil(all.length / lim) || 1 });
    } catch (e) {
      return ok({ orders: [], total: 0, page: 1, pages: 1 });
    }
  },

  // ── Admin: Update Status ──────────────────────────────────────────────────
  updateStatus: async (id, { status }) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
      const snap = await getDoc(doc(db, 'orders', id));
      return ok({ order: { ...snap.data(), _id: id } });
    } catch (e) {
      return err(e.message);
    }
  },
};

export default orderService;
