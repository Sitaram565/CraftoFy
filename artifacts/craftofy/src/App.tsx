import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import NavBar from './components/layout/NavBar';
import BottomNav from './components/layout/BottomNav';
import Footer from './components/layout/Footer';

import Home from './pages/home/Home';
import ProductListPage from './pages/products/ProductListPage';
import ProductDetails from './pages/products/ProductDetails';
import Cart from './pages/cart/Cart';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Profile from './pages/profile/Profile';
import CustomOrder from './pages/customorder/CustomOrder';
import MyOrders from './pages/orders/MyOrders';
import AdminPanel from './pages/admin/AdminPanel';
import NotFound from './components/ui/NotFound';
import { ErrorBoundary } from './components/error-boundary';
import {
  getSafeCartCount,
  isPlainObject,
  safeReadCart,
  safeWriteJson,
} from './lib/storage';
import { AuthProvider, useAuth } from './lib/auth-context';
import { authApi } from './lib/auth-api';

function AdminPanelRoute() {
  const adminApi = authApi as typeof authApi & {
    adminUsers?: () => Promise<{ users: Array<Record<string, unknown>> }>;
  };
  adminApi.adminUsers ??= async () => {
    const response = await fetch('/api/admin/users', { credentials: 'include' });
    if (!response.ok) throw new Error('Administrator data is unavailable.');
    return await response.json() as { users: Array<Record<string, unknown>> };
  };
  return <AdminPanel />;
}

function AppContent() {
  const auth = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const [cart, setCart] = useState<Record<string, number>>(() =>
    safeReadCart('craftofy_cart'),
  );

  function saveCart(newCart: Record<string, number>) {
    setCart(newCart);
    safeWriteJson('craftofy_cart', newCart);
  }

  function addToCart(productId: string | number, qty = 1) {
    const id = String(productId);
    const currentCart = isPlainObject(cart) ? cart : {};
    const currentQty =
      typeof currentCart[id] === 'number' && Number.isFinite(currentCart[id])
        ? currentCart[id]
        : 0;
    saveCart({ ...currentCart, [id]: currentQty + qty });
  }

  function removeFromCart(productId: string | number) {
    const newCart = isPlainObject(cart) ? { ...cart } : {};
    delete newCart[String(productId)];
    saveCart(newCart);
  }

  function updateQty(productId: string | number, qty: number) {
    const id = String(productId);
    if (qty < 1) { removeFromCart(id); return; }
    const currentCart = isPlainObject(cart) ? cart : {};
    saveCart({ ...currentCart, [id]: qty });
  }

  async function handleLogout() {
    setLogoutError('');
    try { await auth.logout(); }
    catch { setLogoutError('Logout could not reach the account service. Please try again.'); }
  }

  const cartCount = getSafeCartCount(cart);
  const location = useLocation();

  const isAdmin = location.pathname.startsWith('/admin');
  const hideBottomNav = ['/login', '/signup'].includes(location.pathname) || isAdmin;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {!isAdmin && <NavBar cartCount={cartCount} user={auth.user} onLogout={handleLogout} />}

      {auth.offline && !['/login', '/signup'].includes(location.pathname) && (
        <div role="status" className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
          Account services are temporarily unavailable. You can continue browsing the storefront.
        </div>
      )}
      {logoutError && <p role="alert" className="bg-red-50 border-b border-red-200 px-4 py-2 text-center text-xs text-red-800">{logoutError}</p>}

      <main className="flex-1">
        <ErrorBoundary resetKey={location.pathname}>
          <Routes>
            <Route path="/" element={<Home onAddToCart={addToCart} />} />
            <Route path="/products" element={<ProductListPage onAddToCart={addToCart} />} />
            <Route path="/category/:categoryId" element={<ProductListPage onAddToCart={addToCart} />} />
            <Route path="/product/:id" element={<ProductDetails onAddToCart={addToCart} />} />
            <Route path="/cart" element={<Cart cart={cart} onRemoveFromCart={removeFromCart} onUpdateQty={updateQty} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile user={auth.user} onLogout={handleLogout} />} />
            <Route path="/custom-order" element={<CustomOrder />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/admin" element={<AdminPanelRoute />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>

      {!isAdmin && !hideBottomNav && <Footer />}
      {!hideBottomNav && <BottomNav user={auth.user} cartCount={cartCount} />}
    </div>
  );
}

function App() {
  return <AuthProvider><AppContent /></AuthProvider>;
}

export default App;
