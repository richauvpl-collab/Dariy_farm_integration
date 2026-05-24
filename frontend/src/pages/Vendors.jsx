import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, X, Search, Edit2, Trash2, Truck, Box, Activity, Package2, Layers, Users, HeartPulse, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

const initForm = {
  vendor_name: '', organization_name: '', gst_no: '', contact_no: '',
  email: '', max_credit_amount: '', to_pay: '', alt_phone_no: '',
};

export default function Vendors() {
  const navigate = useNavigate(); const location = useLocation();
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault(); const rec = { id: Date.now(), ...form }; setRecords(prev => [rec, ...prev]);
    setShowForm(false); setForm(initForm); toast.success('Vendor added');
  };
  const handleUpdate = (e) => {
    e.preventDefault(); setRecords(prev => prev.map(r => r.id === editId ? { ...r, ...editForm } : r));
    setShowEdit(false); setEditId(null); toast.success('Vendor updated');
  };
  const handleDelete = (id) => {
    if (!confirm('Delete this vendor?')) return; setRecords(prev => prev.filter(r => r.id !== id)); toast.success('Deleted');
  };
  const openEdit = (r) => {
    setEditForm({
      vendor_name: r.vendor_name || '', organization_name: r.organization_name || '',
      gst_no: r.gst_no || '', contact_no: r.contact_no || '', email: r.email || '',
      max_credit_amount: r.max_credit_amount || '', to_pay: r.to_pay || '', alt_phone_no: r.alt_phone_no || '',
    }); setEditId(r.id); setShowEdit(true);
  };
  const filtered = records.filter(r => { if (!search) return true; const q = search.toLowerCase(); return Object.values(r).some(v => String(v).toLowerCase().includes(q)); });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(249,115,22,.12)', color: '#f97316' }}><Truck size={22} /></div>
          <div><h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Vendors</h1><p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Manage vendor contacts</p></div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '1000px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                <th className="text-left px-3 py-3">Vendor</th>
                <th className="text-left px-3 py-3">Organization</th>
                <th className="text-left px-3 py-3">Phone</th>
                <th className="text-left px-3 py-3">GST</th>
                <th className="text-left px-3 py-3">Max Credit</th>
                <th className="text-left px-3 py-3">To Pay</th>
                <th className="text-right px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(249,115,22,.08)', color: '#f97316' }}><Truck size={28} /></div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches' : 'No vendors yet'}</p></div></td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r.id || i} className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-3 py-3"><div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(249,115,22,.12)', color: '#f97316' }}><Building2 size={16} /></div><span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.vendor_name || '-'}</span></div></td>
                  <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.organization_name || '-'}</td>
                  <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.contact_no || '-'}</td>
                  <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.gst_no || '-'}</td>
                  <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>₹{r.max_credit_amount || '0'}</td>
                  <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>₹{r.to_pay || '0'}</td>
                  <td className="px-3 py-3 text-right"><div className="flex items-center justify-end gap-1">
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" style={{ color: '#3b82f6' }}><Edit2 size={15} /></motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20" style={{ color: '#ef4444' }}><Trash2 size={15} /></motion.button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showForm && (
        <><div className="modal-overlay" onClick={() => setShowForm(false)} /><div className="modal-container"><div className="modal-content"><div className="modal-header"><h2 className="modal-title">New Vendor</h2><button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button></div>
        <form onSubmit={handleSubmit}><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Vendor Name *</label><input className="input-field text-sm" value={form.vendor_name} onChange={e => setForm({...form, vendor_name: e.target.value})} placeholder="Name" required /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Organization Name</label><input className="input-field text-sm" value={form.organization_name} onChange={e => setForm({...form, organization_name: e.target.value})} placeholder="Org name" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>GST No</label><input className="input-field text-sm" value={form.gst_no} onChange={e => setForm({...form, gst_no: e.target.value})} placeholder="GST" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Contact No *</label><input className="input-field text-sm" value={form.contact_no} onChange={e => setForm({...form, contact_no: e.target.value})} placeholder="Phone" required /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Email</label><input type="email" className="input-field text-sm" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Max Credit Amount (₹)</label><input className="input-field text-sm" value={form.max_credit_amount} onChange={e => setForm({...form, max_credit_amount: e.target.value})} placeholder="Max credit" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>To Pay (₹)</label><input className="input-field text-sm" value={form.to_pay} onChange={e => setForm({...form, to_pay: e.target.value})} placeholder="To pay" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Alt Phone No</label><input className="input-field text-sm" value={form.alt_phone_no} onChange={e => setForm({...form, alt_phone_no: e.target.value})} placeholder="Alt phone" /></div>
        </div><div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}><button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> Save</button><button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button></div></form></div></div></>
      )}
      {showEdit && (
        <><div className="modal-overlay" onClick={() => { setShowEdit(false); setEditId(null); }} /><div className="modal-container"><div className="modal-content"><div className="modal-header"><h2 className="modal-title">Edit Vendor</h2><button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button></div>
        <form onSubmit={handleUpdate}><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Vendor Name *</label><input className="input-field text-sm" value={editForm.vendor_name} onChange={e => setEditForm({...editForm, vendor_name: e.target.value})} required /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Organization Name</label><input className="input-field text-sm" value={editForm.organization_name} onChange={e => setEditForm({...editForm, organization_name: e.target.value})} /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>GST No</label><input className="input-field text-sm" value={editForm.gst_no} onChange={e => setEditForm({...editForm, gst_no: e.target.value})} /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Contact No *</label><input className="input-field text-sm" value={editForm.contact_no} onChange={e => setEditForm({...editForm, contact_no: e.target.value})} required /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Email</label><input type="email" className="input-field text-sm" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Max Credit Amount (₹)</label><input className="input-field text-sm" value={editForm.max_credit_amount} onChange={e => setEditForm({...editForm, max_credit_amount: e.target.value})} /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>To Pay (₹)</label><input className="input-field text-sm" value={editForm.to_pay} onChange={e => setEditForm({...editForm, to_pay: e.target.value})} /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Alt Phone No</label><input className="input-field text-sm" value={editForm.alt_phone_no} onChange={e => setEditForm({...editForm, alt_phone_no: e.target.value})} /></div>
        </div><div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}><button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> Save Changes</button><button type="button" onClick={() => { setShowEdit(false); setEditId(null); }} className="btn-secondary">Cancel</button></div></form></div></div></>
      )}
    </motion.div>
  );
}
