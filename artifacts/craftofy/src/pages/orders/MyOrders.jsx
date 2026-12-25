import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineDesignServices } from 'react-icons/md';
import { FiPackage } from 'react-icons/fi';
import { authApi } from '../../lib/auth-api';
import { useAuth } from '../../lib/auth-context';

const STEPS = [
  { key: 'accepted', label: 'Order Accepted' },
  { key: 'design', label: 'Design Confirmation' },
  { key: 'manufacturing', label: 'Factory / Manufacturing' },
  { key: 'carving', label: 'Wood Carving & Assembly' },
  { key: 'polishing', label: 'Polishing & Finishing' },
  { key: 'quality', label: 'Quality Check' },
  { key: 'dispatch', label: 'Dispatched' },
  { key: 'delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

function OrderTimeline({ order }) {
  const [expanded, setExpanded] = useState(true);
  const currentStepIndex = STEPS.findIndex(step => step.key === (order.currentStep || 'accepted'));
  return <article className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <button onClick={() => setExpanded(value => !value)} className="w-full flex items-start justify-between px-4 py-4 hover:bg-gray-50 transition text-left">
      <div><div className="flex items-center gap-2 mb-0.5"><span className="text-lg">🛋️</span><span className="font-bold text-gray-800 text-sm">Custom Furniture</span></div>
        <p className="text-xs text-gray-400">Order #{order.orderNumber} · {new Date(order.createdAt).toLocaleDateString()}</p>
        <p className="text-xs mt-1"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${order.currentStep === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{STEPS.find(step => step.key === order.currentStep)?.label || 'Order Accepted'}</span></p>
      </div>
      <div className="text-right shrink-0 ml-3"><p className="font-bold text-gray-800 text-sm">₹{Math.round(order.totalPaise / 100).toLocaleString('en-IN')}</p><p className="text-gray-400 text-xs mt-0.5">{expanded ? 'Hide' : 'Track'}</p></div>
    </button>
    {expanded && <div className="px-4 pb-4 border-t border-gray-50"><div className="relative mt-3">
      {STEPS.map((step, index) => {
        const done = index < currentStepIndex;
        const current = index === currentStepIndex;
        return <div key={step.key} className="flex items-start gap-3 mb-2 last:mb-0"><div className="flex flex-col items-center shrink-0" style={{ width: 20 }}>
          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center z-10 ${done ? 'bg-amber-500 border-amber-500' : current ? 'bg-white border-amber-500 shadow-md' : 'bg-white border-gray-200'}`}>{done && <span className="text-white text-[8px] font-bold">✓</span>}{current && <span className="w-2 h-2 bg-amber-500 rounded-full block animate-pulse"/>}</div>
          {index < STEPS.length - 1 && <div className={`w-0.5 h-5 mt-0.5 ${done ? 'bg-amber-400' : 'bg-gray-200'}`}/>}</div>
          <p className={`text-sm font-medium leading-tight ${current ? 'text-amber-600 font-bold' : done ? 'text-gray-700' : 'text-gray-400'}`}>{step.label}{current && <span className="ml-2 text-[10px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-bold">Current</span>}</p>
        </div>;
      })}
    </div></div>}
  </article>;
}

export default function MyOrders() {
  const auth = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (auth.loading) return;
    if (!auth.user) { setOrders([]); setLoading(false); setError(''); return; }
    let active = true;
    setOrders([]); setLoading(true); setError('');
    authApi.myOrders().then(result => { if (active) setOrders(result.orders); })
      .catch(requestError => { if (active) setError(requestError instanceof Error ? requestError.message : 'Orders are temporarily unavailable.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [auth.loading, auth.user?.id]);

  if (auth.loading || loading) return <div className="min-h-[60vh] grid place-items-center text-gray-500">Loading your orders…</div>;
  if (!auth.user) return <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6 text-center pb-24"><FiPackage className="text-7xl text-gray-200"/><h2 className="text-xl font-bold text-gray-700">Sign in to view your orders</h2><p className="text-sm text-gray-400 max-w-xs">Orders are shown from your account only.</p><Link to="/login" className="bg-green-700 text-white font-bold px-8 py-3 rounded-full text-sm">Sign In</Link></div>;
  if (error) return <div className="max-w-2xl mx-auto px-6 py-12 text-center"><p role="alert" className="text-sm text-red-700">{error}</p></div>;
  if (orders.length === 0) return <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6 text-center pb-24"><FiPackage className="text-7xl text-gray-200"/><h2 className="text-xl font-bold text-gray-700">No account orders yet</h2><p className="text-sm text-gray-400 max-w-xs">Place an order while signed in to track it here.</p><Link to="/custom-order" className="bg-green-700 text-white font-bold px-8 py-3 rounded-full text-sm">Place Custom Order</Link></div>;

  return <div className="max-w-2xl mx-auto px-3 sm:px-6 pt-4 pb-28 sm:pb-10"><div className="flex items-center gap-3 mb-5"><MdOutlineDesignServices className="text-3xl text-green-700"/><div><h1 className="text-xl font-bold text-gray-800">My Orders</h1><p className="text-sm text-gray-400">{orders.length} order{orders.length !== 1 ? 's' : ''} on your account</p></div></div>
    <div className="flex flex-col gap-4">{orders.map(order => <OrderTimeline key={order.id} order={order}/>)}</div>
    <div className="mt-6 text-center"><Link to="/custom-order" className="text-green-700 text-sm font-semibold hover:underline">+ Place Another Order</Link></div>
  </div>;
}