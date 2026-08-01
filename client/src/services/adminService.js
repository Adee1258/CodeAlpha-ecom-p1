/**
 * services/adminService.js — Firebase Firestore Admin Service
 */
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { DUMMY_PRODUCTS, DUMMY_CATEGORIES } from '../data/dummyData';

const ok = (data) => Promise.resolve({ data });

const adminService = {

  getDashboard: async () => {
    try {
      // Orders from Firestore
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const orders = ordersSnap.docs.map(d => ({
        ...d.data(), _id: d.id,
        createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      }));

      // Users from Firestore
      const usersSnap = await getDocs(collection(db, 'users'));

      // Stats
      const totalRevenue  = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.totalPrice || 0), 0);
      const totalOrders   = orders.length;
      const totalProducts = DUMMY_PRODUCTS.length;
      const totalUsers    = usersSnap.size;

      // Recent orders (last 5)
      const recentOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(o => ({
          ...o,
          user: { name: o.shippingAddress?.fullName || 'Customer' },
        }));

      // Low stock products (stock <= 5)
      const lowStockProducts = DUMMY_PRODUCTS
        .filter(p => p.stock <= 5)
        .slice(0, 5);

      // Top products by rating
      const topProducts = [...DUMMY_PRODUCTS]
        .sort((a, b) => (b.ratings?.count || 0) - (a.ratings?.count || 0))
        .slice(0, 5);

      // Monthly sales (last 6 months)
      const monthlySales = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (5 - i));
        const month = d.toLocaleString('default', { month: 'short' });
        const monthOrders = orders.filter(o => {
          const od = new Date(o.createdAt);
          return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
        });
        return {
          month,
          revenue: monthOrders.reduce((s, o) => s + (o.totalPrice || 0), 0),
          orders:  monthOrders.length,
        };
      });

      return ok({
        dashboard: {
          stats: { totalRevenue, totalOrders, totalProducts, totalUsers },
          recentOrders,
          lowStockProducts,
          topProducts,
          monthlySales,
        }
      });
    } catch (e) {
      // Fallback with dummy data
      return ok({
        dashboard: {
          stats: { totalRevenue: 0, totalOrders: 0, totalProducts: DUMMY_PRODUCTS.length, totalUsers: 0 },
          recentOrders: [],
          lowStockProducts: DUMMY_PRODUCTS.filter(p => p.stock <= 5).slice(0, 5),
          topProducts: DUMMY_PRODUCTS.slice(0, 5),
          monthlySales: [],
        }
      });
    }
  },
};

export default adminService;
