/**
 * App.js — Root component with all routes
 */

import React, { Suspense } from 'react';
import { Routes, Route }   from 'react-router-dom';

// Layouts
import MainLayout  from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Guards
import ProtectedRoute from './components/common/ProtectedRoute';
import Spinner        from './components/common/Spinner';

// Auth Pages
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer Pages
import HomePage          from './pages/customer/HomePage';
import ProductsPage      from './pages/customer/ProductsPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage          from './pages/customer/CartPage';
import CheckoutPage      from './pages/customer/CheckoutPage';
import OrdersPage, { OrderDetailPage } from './pages/customer/OrdersPage';
import ProfilePage       from './pages/customer/ProfilePage';
import WishlistPage      from './pages/customer/WishlistPage';

// Admin Pages
import AdminLoginPage  from './pages/admin/AdminLoginPage';
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminProducts   from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders     from './pages/admin/AdminOrders';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminProfile    from './pages/admin/AdminProfile';

// 404
const NotFoundPage = () => (
  <div className="empty-state" style={{ padding: '80px 16px', textAlign: 'center' }}>
    <p style={{ fontSize: '80px' }}>😕</p>
    <h3 style={{ fontSize: '32px' }}>404 — Page Not Found</h3>
    <p>The page you're looking for doesn't exist.</p>
    <a href="/" className="btn btn-primary" style={{ marginTop: '20px' }}>Go Home</a>
  </div>
);

const App = () => {
  return (
    <Suspense fallback={<Spinner fullScreen />}>
      <Routes>

        {/* ── Admin Portal (separate login) ── */}
        <Route path="/admin-portal" element={<AdminLoginPage />} />

        {/* ── Auth ── */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ── Customer ── */}
        <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
        <Route path="/products"     element={<MainLayout><ProductsPage /></MainLayout>} />
        <Route path="/products/:id" element={<MainLayout><ProductDetailPage /></MainLayout>} />
        <Route path="/cart"         element={<MainLayout><CartPage /></MainLayout>} />
        <Route path="/wishlist"     element={<MainLayout><WishlistPage /></MainLayout>} />

        <Route path="/checkout" element={
          <MainLayout><ProtectedRoute><CheckoutPage /></ProtectedRoute></MainLayout>
        } />
        <Route path="/orders" element={
          <MainLayout><ProtectedRoute><OrdersPage /></ProtectedRoute></MainLayout>
        } />
        <Route path="/orders/:id" element={
          <MainLayout><ProtectedRoute><OrderDetailPage /></ProtectedRoute></MainLayout>
        } />
        <Route path="/profile" element={
          <MainLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></MainLayout>
        } />

        {/* ── Admin ── */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminDashboard /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/products" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminProducts /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/categories" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminCategories /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/orders" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminOrders /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminUsers /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/profile" element={
          <ProtectedRoute adminOnly>
            <AdminLayout><AdminProfile /></AdminLayout>
          </ProtectedRoute>
        } />

        {/* ── 404 ── */}
        <Route path="*" element={<MainLayout><NotFoundPage /></MainLayout>} />

      </Routes>
    </Suspense>
  );
};

export default App;
