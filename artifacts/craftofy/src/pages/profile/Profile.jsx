import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser, FiLogOut, FiMapPin, FiHelpCircle, FiPackage, FiCreditCard,
  FiPlus, FiTrash2, FiShield,
} from 'react-icons/fi';
import { authApi } from '../../lib/auth-api';
import { useAuth } from '../../lib/auth-context';

const EMPTY_ADDRESS = { label: 'Home', name: '', phone: '', line1: '', city: '', state: '', pincode: '' };

function AccountInfo({ user, onSaved }) {
  const [values, setValues] = useState({
    name: user.name || '', email: user.email || '', phone: user.phone || '',
    dob: user.dob || '', gender: user.gender || '',
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setValues({ name: user.name || '', email: user.email || '', phone: user.phone || '', dob: user.dob || '', gender: user.gender || '' });
  }, [user]);

  async function save(event) {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try { await onSaved(values); setMessage('Profile saved.'); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Profile could not be saved.'); }
    finally { setBusy(false); }
  }

  const fields = [
    ['name', 'Full Name', 'text'], ['email', 'Email Address', 'email'],
    ['phone', 'Mobile Number', 'tel'], ['dob', 'Date of Birth', 'date'], ['gender', 'Gender', 'text'],
  ];
  return <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><FiUser className="text-green-700"/>Personal Information</h3>
    <form onSubmit={save} className="space-y-3">
      {fields.map(([key, label, type]) => <label key={key} className="block">
        <span className="text-xs text-gray-500 mb-1 block">{label}</span>
        <input type={type} value={values[key]} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
          className="w-full max-w-xl border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </label>)}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white text-sm font-bold px-5 py-2.5 rounded-xl">{busy ? 'Saving…' : 'Save Profile'}</button>
    </form>
  </section>;
}

function Addresses({ addresses, setAddresses }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await authApi.createAddress(form);
      setAddresses(current => [...current, result.address]);
      setForm(EMPTY_ADDRESS); setAdding(false);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Address could not be saved.'); }
    finally { setBusy(false); }
  }

  async function remove(id) {
    setError('');
    try { await authApi.deleteAddress(id); setAddresses(current => current.filter(address => address.id !== id)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Address could not be removed.'); }
  }

  const fields = [['label', 'Label'], ['name', 'Full Name'], ['phone', 'Mobile'], ['line1', 'Address Line'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']];
  return <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
    <div className="flex items-center justify-between mb-3"><h3 className="font-bold text-gray-800 flex items-center gap-2"><FiMapPin className="text-green-700"/>Saved Addresses</h3>
      <button onClick={() => setAdding(open => !open)} className="flex items-center gap-1 text-xs text-green-700 font-bold border border-green-700 rounded-full px-3 py-1 hover:bg-green-50"><FiPlus size={12}/>Add New</button></div>
    {error && <p role="alert" className="text-sm text-red-600 mb-3">{error}</p>}
    {addresses.length === 0 && !adding && <p className="text-sm text-gray-400 text-center py-4">No addresses saved yet</p>}
    {addresses.map(address => <div key={address.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl mb-2">
      <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded mt-0.5">{address.label}</span>
      <div className="flex-1"><p className="text-sm font-semibold text-gray-800">{address.name}</p><p className="text-xs text-gray-500">{address.line1}, {address.city}, {address.state} - {address.pincode}</p><p className="text-xs text-gray-400">{address.phone}</p></div>
      <button aria-label={`Remove ${address.label} address`} onClick={() => void remove(address.id)} className="text-red-400 hover:text-red-600 p-1"><FiTrash2 size={14}/></button>
    </div>)}
    {adding && <form onSubmit={save} className="border border-green-200 rounded-xl p-4 mt-2 bg-green-50">
      <div className="grid grid-cols-2 gap-3 mb-3">{fields.map(([key, label]) => <label key={key} className={key === 'line1' ? 'col-span-2' : ''}>
        <span className="text-xs font-medium text-gray-600 mb-1 block">{label}</span>
        <input required value={form[key]} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </label>)}</div>
      <div className="flex gap-2"><button disabled={busy} className="flex-1 bg-green-700 disabled:opacity-60 text-white text-sm font-bold py-2 rounded-lg">{busy ? 'Saving…' : 'Save Address'}</button><button type="button" onClick={() => setAdding(false)} className="flex-1 border border-gray-300 text-gray-600 text-sm font-semibold py-2 rounded-lg">Cancel</button></div>
    </form>}
  </section>;
}

function ChangePassword({ onChange }) {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setMessage('');
    if (values.newPassword.length < 12) { setError('Use at least 12 characters for your new password.'); return; }
    if (values.newPassword !== values.confirm) { setError('The new passwords do not match.'); return; }
    setBusy(true);
    try { await onChange({ currentPassword: values.currentPassword, newPassword: values.newPassword }); setMessage('Password changed. Other signed-in sessions were ended.'); setValues({ currentPassword: '', newPassword: '', confirm: '' }); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Password could not be changed.'); }
    finally { setBusy(false); }
  }
  return <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
    <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><FiShield className="text-green-700"/>Security</h3>
    <p className="text-xs text-gray-500 mb-4">Change your password using your current password.</p>
    <form onSubmit={submit} className="space-y-3 max-w-xl">{[['currentPassword', 'Current Password'], ['newPassword', 'New Password'], ['confirm', 'Confirm New Password']].map(([key, label]) => <label key={key} className="block">
      <span className="text-xs font-medium text-gray-600 mb-1 block">{label}</span><input required type="password" autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'} value={values[key]} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
    </label>)}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}{error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white text-sm font-bold px-5 py-2.5 rounded-xl">{busy ? 'Updating…' : 'Change Password'}</button>
    </form>
  </section>;
}

function HelpSection() {
  const faqs = [
    ['How long does delivery take?', '25–45 working days for custom orders. Standard items in 5–7 days.'],
    ['Can I return a custom order?', 'Custom orders are non-returnable unless there is a manufacturing defect.'],
    ['How do I track my order?', 'Visit My Orders to view status for orders placed on your account.'],
    ['What warranty do you offer?', 'Warranty details are provided with each eligible product.'],
  ];
  return <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4"><h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><FiHelpCircle className="text-green-700"/>Help & Support</h3>
    <div className="space-y-3">{faqs.map(([question, answer]) => <details key={question} className="border border-gray-100 rounded-xl overflow-hidden"><summary className="px-4 py-3 text-sm font-semibold text-gray-800 cursor-pointer hover:bg-gray-50">{question}</summary><p className="px-4 py-3 text-xs text-gray-500 border-t border-gray-100 bg-gray-50">{answer}</p></details>)}</div>
    <div className="grid grid-cols-2 gap-3 mt-4"><a href="tel:1800CRAFTOFY" className="border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Call Support</a><a href="mailto:support@craftofy.in" className="border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Email Support</a></div>
  </section>;
}

export default function Profile() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('account');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [dataError, setDataError] = useState('');
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    if (!auth.user) return;
    let active = true;
    Promise.all([authApi.myOrders(), authApi.addresses()]).then(([orderResult, addressResult]) => {
      if (!active) return;
      setOrders(orderResult.orders); setAddresses(addressResult.addresses); setDataError('');
    }).catch(requestError => { if (active) setDataError(requestError instanceof Error ? requestError.message : 'Account data is unavailable.'); });
    return () => { active = false; };
  }, [auth.user?.id]);

  if (auth.loading) return <div className="min-h-[60vh] grid place-items-center text-gray-500">Loading account…</div>;
  if (!auth.user) return <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6 text-center"><FiUser className="text-7xl text-gray-200"/><h2 className="text-xl font-bold text-gray-700">Please log in</h2><p className="text-sm text-gray-400">Sign in to view your profile and saved account data.</p><Link to="/login" className="bg-green-700 text-white font-bold px-8 py-3 rounded-full text-sm">Sign In</Link></div>;

  const tabs = [
    { key: 'account', icon: '👤', label: 'Account' }, { key: 'orders', icon: '📦', label: 'Orders' },
    { key: 'addresses', icon: '📍', label: 'Addresses' }, { key: 'payment', icon: '💳', label: 'Payment' },
    { key: 'security', icon: '🔒', label: 'Security' }, { key: 'help', icon: '❓', label: 'Help' },
  ];
  async function logout() {
    setLogoutError('');
    try { await auth.logout(); navigate('/'); }
    catch (requestError) { setLogoutError(requestError instanceof Error ? requestError.message : 'Logout is temporarily unavailable.'); }
  }

  return <div className="max-w-2xl mx-auto px-3 sm:px-6 pt-4 pb-28 sm:pb-10">
    <div className="bg-gradient-to-r from-green-800 to-green-600 rounded-2xl p-5 mb-5 flex items-center justify-between"><div className="flex items-center gap-4"><div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-2xl">{(auth.user.name || 'U').charAt(0).toUpperCase()}</div><div><h2 className="text-white font-bold text-lg leading-tight">{auth.user.name}</h2><p className="text-green-200 text-xs">{auth.user.email}</p><p className="text-green-300 text-xs mt-0.5">{auth.user.phone || 'Add phone number'}</p></div></div><button onClick={() => void logout()} className="flex items-center gap-1.5 bg-white/20 hover:bg-red-500 text-white text-xs font-semibold px-3 py-2 rounded-xl transition"><FiLogOut size={13}/>Logout</button></div>
    {logoutError && <p role="alert" className="mb-3 text-sm text-red-700">{logoutError}</p>}
    {dataError && <p role="alert" className="mb-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">{dataError}</p>}
    <div className="grid grid-cols-3 gap-2 mb-5">{[
      { label: 'Orders', value: orders.length, icon: '📦', to: '/my-orders' }, { label: 'Addresses', value: addresses.length, icon: '📍', to: null }, { label: 'Wishlist', value: '—', icon: '❤️', to: null },
    ].map(item => item.to ? <Link key={item.label} to={item.to} className="bg-white rounded-xl p-3 flex flex-col items-center gap-1 border border-gray-100 shadow-sm hover:border-green-300"><span className="text-xl">{item.icon}</span><span className="text-lg font-bold text-gray-800">{item.value}</span><span className="text-[10px] font-medium text-gray-500">{item.label}</span></Link> : <div key={item.label} className="bg-white rounded-xl p-3 flex flex-col items-center gap-1 border border-gray-100 shadow-sm"><span className="text-xl">{item.icon}</span><span className="text-lg font-bold text-gray-800">{item.value}</span><span className="text-[10px] font-medium text-gray-500">{item.label}</span></div>)}</div>
    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-5 overflow-x-auto">{tabs.map(tab => <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${activeTab === tab.key ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><span>{tab.icon}</span>{tab.label}</button>)}</div>
    {activeTab === 'account' && <AccountInfo user={auth.user} onSaved={auth.updateProfile}/ >}
    {activeTab === 'orders' && <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4"><h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><FiPackage className="text-green-700"/>My Orders</h3>{orders.length === 0 ? <div className="text-center py-8"><p className="text-gray-400 text-sm mb-3">No account orders yet</p><Link to="/custom-order" className="bg-green-700 text-white text-sm font-bold px-6 py-2.5 rounded-full">Place Custom Order</Link></div> : <>{orders.slice(0, 5).map(order => <div key={order.id} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0"><FiPackage className="text-green-700 text-xl"/><div className="flex-1 min-w-0"><p className="text-sm font-semibold text-gray-800">Order #{order.orderNumber}</p><p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p></div><span className="text-xs text-gray-600">{order.currentStep}</span></div>)}<Link to="/my-orders" className="block text-center text-green-700 text-sm font-bold mt-3 hover:underline">View All Orders</Link></>}</section>}
    {activeTab === 'addresses' && <Addresses addresses={addresses} setAddresses={setAddresses}/>}
    {activeTab === 'payment' && <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4"><h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><FiCreditCard className="text-green-700"/>Payment Methods</h3><p className="text-sm text-gray-500">Secure payment options are shown during checkout. No payment methods are saved to this account yet.</p></section>}
    {activeTab === 'security' && <ChangePassword onChange={auth.changePassword}/>}
    {activeTab === 'help' && <HelpSection/>}
  </div>;
}
