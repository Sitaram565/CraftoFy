import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiUsers, FiBarChart2, FiSettings, FiLogOut, FiSearch,
  FiBell, FiTrendingUp, FiTrendingDown, FiMenu, FiShield,
} from 'react-icons/fi';
import { MdOutlineDesignServices } from 'react-icons/md';
import { authApi, type Address, type AuthUser, type OrderRecord } from '../../lib/auth-api';
import { useAuth } from '../../lib/auth-context';
import { safeReadJsonObject, safeWriteJson } from '../../lib/storage';

const DEFAULT_ADMIN_SETTINGS = {
  companyName: 'Craftofy', tagline: 'Premium Interior Design', phone: '1800-CRAFTOFY',
  email: 'support@craftofy.in', gst: 'GSTIN12345IN', address: 'New Delhi, India',
  deliveryDays: '25–45', minOrderValue: '5000', freeDeliveryAbove: '10000',
  returnsPolicy: '10 days', warrantyPeriod: '1–5 years',
};
const ORDER_STATUSES = ['accepted', 'design', 'manufacturing', 'carving', 'polishing', 'quality', 'dispatch', 'delivery', 'delivered', 'cancelled'];
const STATUS_LABELS = {
  accepted: 'Order Accepted', design: 'Design Confirmation', manufacturing: 'Manufacturing',
  carving: 'Wood Carving', polishing: 'Polishing', quality: 'Quality Check',
  dispatch: 'Dispatched', delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};

function StatCard({ icon, label, value, sub, trend, color = 'green' }) {
  const colors = { green: 'bg-green-50 text-green-700', blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-700', purple: 'bg-purple-50 text-purple-700' };
  return <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
    <div className="flex items-start justify-between mb-3"><div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>{icon}</div>
      {trend !== undefined && <span className={`flex items-center gap-0.5 text-xs font-bold ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>{trend >= 0 ? <FiTrendingUp size={12}/> : <FiTrendingDown size={12}/>} {Math.abs(trend)}%</span>}
    </div>
    <p className="text-2xl font-bold text-gray-800">{value}</p><p className="text-sm font-semibold text-gray-600 mt-0.5">{label}</p>{sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
  </div>;
}

function Dashboard({ overview, orders }) {
  const rupees = Math.round((overview?.totalRevenuePaise || 0) / 100);
  return <div>
    <div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Dashboard Overview</h2><p className="text-sm text-gray-400">Craftofy order activity</p></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard icon={<MdOutlineDesignServices size={20}/>} label="Total Orders" value={overview?.totalOrders || 0} sub="Database orders" color="green" />
      <StatCard icon={<span>₹</span>} label="Revenue" value={`₹${rupees.toLocaleString('en-IN')}`} sub="Recorded order totals" color="amber" />
      <StatCard icon={<FiUsers size={18}/>} label="Customers" value={overview?.customerCount || 0} sub="Registered accounts" color="blue" />
      <StatCard icon={<span>📦</span>} label="In Progress" value={overview?.pendingOrders || 0} sub="Active orders" color="purple" />
    </div>
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <h3 className="font-bold text-gray-700 text-sm mb-4">Recent Orders</h3>
      {orders.length === 0 ? <p className="text-gray-400 text-sm text-center py-8">No orders yet</p> : <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-xs text-gray-400 border-b border-gray-100"><th className="text-left pb-3 pr-4">Order</th><th className="text-left pb-3 pr-4">Customer</th><th className="text-left pb-3 pr-4">Date</th><th className="text-left pb-3 pr-4">Amount</th><th className="text-left pb-3">Status</th></tr></thead>
        <tbody>{orders.slice(0, 8).map(order => <tr key={order.id} className="border-b border-gray-50 last:border-0">
          <td className="py-3 pr-4 font-medium text-gray-800 text-xs">#{order.orderNumber}</td><td className="py-3 pr-4 text-xs text-gray-600">{order.customerName}</td>
          <td className="py-3 pr-4 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td><td className="py-3 pr-4 text-xs font-bold text-gray-800">₹{Math.round(order.totalPaise / 100).toLocaleString('en-IN')}</td>
          <td className="py-3 text-xs">{STATUS_LABELS[order.currentStep] || order.currentStep}</td>
        </tr>)}</tbody>
      </table></div>}
    </div>
  </div>;
}

function OrdersManager({ orders, onStatusChange }) {
  const [search, setSearch] = useState('');
  const filtered = orders.filter(order => `${order.customerName} ${order.customerEmail} ${order.orderNumber}`.toLowerCase().includes(search.toLowerCase()));
  return <div>
    <div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Orders</h2><p className="text-sm text-gray-400">{orders.length} total orders</p></div>
    <div className="mb-4 relative"><FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14}/><input placeholder="Search by customer or order..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"/></div>
    {filtered.length === 0 ? <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center"><p className="text-gray-400 text-sm">No orders found</p></div> : <div className="flex flex-col gap-3">
      {filtered.map(order => <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-start justify-between gap-3">
        <div><p className="font-bold text-gray-800 text-sm">#{order.orderNumber}</p><p className="text-xs text-gray-500 mt-1">{order.customerName} · {order.customerEmail} · {order.customerPhone}</p><p className="text-xs text-gray-400 mt-1">{order.deliveryAddress || 'No delivery address'} · {new Date(order.createdAt).toLocaleDateString()}</p></div>
        <div className="flex items-center gap-3 shrink-0"><span className="font-bold text-green-700 text-sm">₹{Math.round(order.totalPaise / 100).toLocaleString('en-IN')}</span><select value={order.currentStep} onChange={e => onStatusChange(order.id, e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white">
          {ORDER_STATUSES.map(status => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </select></div>
      </div>)}
    </div>}
  </div>;
}

function UsersManager({ users }) {
  return <div><div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Registered Users</h2><p className="text-sm text-gray-400">{users.length} accounts</p></div>
    {users.length === 0 ? <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-sm text-gray-400">No accounts found</div> : <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"><table className="w-full text-sm"><thead><tr className="text-xs text-gray-400 border-b bg-gray-50"><th className="text-left px-5 py-3">Name</th><th className="text-left px-5 py-3">Email</th><th className="text-left px-5 py-3">Phone</th><th className="text-left px-5 py-3">Role</th></tr></thead><tbody>
      {users.map(user => <tr key={user.id} className="border-b border-gray-50"><td className="px-5 py-3.5 font-medium text-gray-800">{user.name}</td><td className="px-5 py-3.5 text-gray-500 text-xs">{user.email}</td><td className="px-5 py-3.5 text-gray-500 text-xs">{user.phone || '—'}</td><td className="px-5 py-3.5 text-xs">{user.role}</td></tr>)}
    </tbody></table></div>}
  </div>;
}

function Analytics({ overview, orders }) {
  const byStatus = ORDER_STATUSES.map(status => ({ status, count: orders.filter(order => order.currentStep === status).length }));
  return <div><div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Analytics</h2><p className="text-sm text-gray-400">Order insights</p></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"><StatCard icon={<span>₹</span>} label="Revenue" value={`₹${Math.round((overview?.totalRevenuePaise || 0) / 100).toLocaleString('en-IN')}`} color="green"/><StatCard icon={<span>📊</span>} label="Average Order" value={`₹${orders.length ? Math.round((overview?.totalRevenuePaise || 0) / orders.length / 100).toLocaleString('en-IN') : 0}`} color="amber"/><StatCard icon={<span>✅</span>} label="Delivered" value={overview?.deliveredOrders || 0} color="blue"/><StatCard icon={<span>%</span>} label="Completion" value={`${orders.length ? Math.round((overview?.deliveredOrders || 0) / orders.length * 100) : 0}%`} color="purple"/></div>
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"><h3 className="font-bold text-gray-700 text-sm mb-4">Orders by Status</h3><div className="space-y-3">{byStatus.filter(row => row.count > 0).map(row => <div key={row.status} className="flex items-center gap-3"><span className="text-xs text-gray-500 w-40">{STATUS_LABELS[row.status]}</span><div className="flex-1 bg-gray-100 rounded-full h-2"><div className="bg-green-600 h-2 rounded-full" style={{ width: `${orders.length ? row.count / orders.length * 100 : 0}%` }}/></div><span className="text-xs font-bold">{row.count}</span></div>)}</div></div>
  </div>;
}

function Settings() {
  const [info, setInfo] = useState(() => ({ ...DEFAULT_ADMIN_SETTINGS, ...safeReadJsonObject('craftofy_settings', DEFAULT_ADMIN_SETTINGS) }));
  const sections = [
    { title: 'Company Info', fields: [['companyName', 'Company Name'], ['tagline', 'Tagline'], ['phone', 'Support Phone'], ['email', 'Support Email'], ['gst', 'GST Number'], ['address', 'HQ Address']] },
    { title: 'Order Settings', fields: [['deliveryDays', 'Delivery Days'], ['minOrderValue', 'Min Order (₹)'], ['freeDeliveryAbove', 'Free Delivery Above (₹)'], ['returnsPolicy', 'Returns Policy'], ['warrantyPeriod', 'Warranty Period']] },
  ];
  return <div><div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Company Settings</h2></div><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{sections.map(({ title, fields }) => <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"><h3 className="font-bold text-gray-700 mb-4 text-sm">{title}</h3>{fields.map(([key, label]) => <div key={key} className="mb-3"><label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label><input value={info[key] || ''} onChange={e => setInfo(previous => ({ ...previous, [key]: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"/></div>)}</div>)}</div><button onClick={() => { safeWriteJson('craftofy_settings', info); }} className="mt-4 bg-green-700 text-white font-bold px-8 py-3 rounded-xl">Save Settings</button></div>;
}

export default function AdminPanel() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Panel — Craftofy';
    return () => { document.title = 'Craftofy'; };
  }, []);

  useEffect(() => {
    if (auth.user?.role !== 'admin') return;
    let active = true;
    setLoading(true);
    Promise.all([authApi.adminOverview(), authApi.adminOrders(), authApi.adminUsers()])
      .then(([nextOverview, nextOrders, nextUsers]) => {
        if (!active) return;
        setOverview(nextOverview);
        setOrders(nextOrders.orders);
        setUsers(nextUsers.users);
        setError('');
      })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : 'Admin data is unavailable.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [auth.user]);

  if (auth.loading) return <div className="min-h-[60vh] grid place-items-center text-gray-500">Checking account…</div>;
  if (!auth.user) return <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center"><FiShield className="text-6xl text-gray-300"/><h1 className="text-xl font-bold text-gray-800">Administrator sign in</h1><p className="text-sm text-gray-500">Sign in with an administrator account to open this panel.</p><Link to="/login" className="bg-green-700 text-white font-bold px-6 py-3 rounded-xl">Sign In</Link></div>;
  if (auth.user.role !== 'admin') return <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center"><h1 className="text-xl font-bold text-gray-800">Administrator access required</h1><Link to="/" className="text-green-700 font-semibold">Return to store</Link></div>;

  const navItems = [
    { key: 'dashboard', icon: <FiGrid/>, label: 'Dashboard' }, { key: 'orders', icon: <MdOutlineDesignServices/>, label: 'Orders' },
    { key: 'users', icon: <FiUsers/>, label: 'Users' }, { key: 'analytics', icon: <FiBarChart2/>, label: 'Analytics' }, { key: 'settings', icon: <FiSettings/>, label: 'Settings' },
  ];
  async function updateStatus(id, status) {
    try {
      const result = await authApi.updateOrderStatus(id, status);
      setOrders(current => current.map(order => order.id === id ? result.order : order));
      const refreshed = await authApi.adminOverview();
      setOverview(refreshed);
      setError('');
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to update order status.'); }
  }
  async function logout() { await auth.logout(); navigate('/'); }

  return <div className="flex h-screen bg-gray-50 overflow-hidden">
    <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} bg-gray-900 flex flex-col transition-all duration-300 shrink-0`}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-800"><div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center shrink-0"><span className="text-white font-bold text-sm">C</span></div>{sidebarOpen && <div><p className="text-white font-bold text-sm">Craftofy</p><p className="text-gray-400 text-[10px]">Admin Panel</p></div>}</div>
      <nav className="flex-1 py-4 px-2 overflow-y-auto">{navItems.map(item => <button key={item.key} onClick={() => setSection(item.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition text-left ${section === item.key ? 'bg-green-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><span className="text-lg shrink-0">{item.icon}</span>{sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}</button>)}</nav>
      <div className="px-2 pb-4"><button onClick={() => void logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-900/50 hover:text-red-400 transition"><FiLogOut className="shrink-0 text-lg"/>{sidebarOpen && <span className="text-sm font-medium">Logout</span>}</button><Link to="/" className="block px-3 py-2.5 text-gray-500 hover:text-white">{sidebarOpen ? 'Back to Store' : '⌂'}</Link></div>
    </aside>
    <div className="flex-1 flex flex-col overflow-hidden"><header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shrink-0"><div className="flex items-center gap-3"><button onClick={() => setSidebarOpen(open => !open)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"><FiMenu size={18}/></button><h1 className="font-bold text-gray-800 text-sm capitalize">{section}</h1></div><div className="flex items-center gap-2"><FiBell className="text-gray-500"/><span className="text-xs font-semibold text-gray-700">{auth.user.name}</span></div></header>
      <main className="flex-1 overflow-y-auto p-6">{error && <p role="alert" className="mb-4 bg-red-50 text-red-700 border border-red-200 rounded-xl p-3 text-sm">{error}</p>}{loading ? <p className="text-sm text-gray-500">Loading administrator data…</p> : <>{section === 'dashboard' && <Dashboard overview={overview} orders={orders}/ >}{section === 'orders' && <OrdersManager orders={orders} onStatusChange={updateStatus}/ >}{section === 'users' && <UsersManager users={users}/ >}{section === 'analytics' && <Analytics overview={overview} orders={orders}/ >}{section === 'settings' && <Settings/>}</>}</main>
    </div>
  </div>;
}
