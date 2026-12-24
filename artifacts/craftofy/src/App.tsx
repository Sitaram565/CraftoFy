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
  safeReadUser,
  safeRemoveStorage,
  safeWriteJson,
  type StoredUser,
} from './lib/storage';

function App() {
  const [cart, setCart] = useState<Record<string, number>>(() =>
    safeReadCart('craftofy_cart'),
  );

  const [user, setUser] = useState<StoredUser | null>(() =>
    safeReadUser('craftofy_user'),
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

  function handleLogin(u: StoredUser) { setUser(u); }

  function handleLogout() {
    safeRemoveStorage('craftofy_user');
    setUser(null);
  }

  function handleUserUpdate(updatedUser: StoredUser) {
    setUser(updatedUser);
  }

  const cartCount = getSafeCartCount(cart);
  const location = useLocation();

  const isAdmin = location.pathname.startsWith('/admin');
  const hideBottomNav = ['/login', '/signup'].includes(location.pathname) || isAdmin;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {!isAdmin && <NavBar cartCount={cartCount} user={user} onLogout={handleLogout} />}

      <main className="flex-1">
        <ErrorBoundary resetKey={location.pathname}>
          <Routes>
            <Route path="/" element={<Home onAddToCart={addToCart} />} />
            <Route path="/products" element={<ProductListPage onAddToCart={addToCart} />} />
            <Route path="/category/:categoryId" element={<ProductListPage onAddToCart={addToCart} />} />
            <Route path="/product/:id" element={<ProductDetails onAddToCart={addToCart} />} />
            <Route path="/cart" element={<Cart cart={cart} onRemoveFromCart={removeFromCart} onUpdateQty={updateQty} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/signup" element={<Signup onLogin={handleLogin} />} />
            <Route path="/profile" element={<Profile user={user} onLogout={handleLogout} onUpdate={handleUserUpdate} />} />
            <Route path="/custom-order" element={<CustomOrder />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>

      {!isAdmin && !hideBottomNav && <Footer />}
      {!hideBottomNav && <BottomNav user={user} cartCount={cartCount} />}
    </div>
  );
}

export default App;
