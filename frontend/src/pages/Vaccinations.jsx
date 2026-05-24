import { useState, useEffect } from 'react';
import { vaccinationAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Plus, Save, X, Search, Edit2, Trash2, Package, ShoppingCart, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];

const initForm = {
  purchase_date: today(), bill_code: '', item_name: 'chokada',
  item_type: 'Fodder', quantity: '', unit: 'Kg', rate: '', paid: 'yes', remarks: '',
};

const FIELDS = [
  { key: 'purchase_date', label: 'Date', type: 'date' },
  { key: 'bill_code', label: 'Bill Code', type: 'text' },
  { key: 'item_name', label: 'Item', type: 'text' },
  { key: 'item_type', label: 'Type', type: 'text' },
  { key: 'quantity', label: 'Qty', type: 'text' },
  { key: 'unit', label: 'Unit', type: 'text' },
  { key: 'rate', label: 'Rate(₹)', type: 'text' },
  { key: 'paid', label: 'Paid', type: 'text' },
  { key: 'remarks', label: 'Remarks', type: 'text' },
];

export default function Vaccinations() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { const r = await vaccinationAPI.list({ limit: 200 }); setRecords(r.data.records || []); }
    catch { setRecords([]); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await vaccinationAPI.create({
        vaccine_name: form.item_name, vaccination_date: form.purchase_date,
        next_due_date: '', cost: parseFloat(form.rate || 0),
        administered_by: form.paid, batch_no: form.bill_code,
        quantity: form.quantity, unit: form.unit, item_type: form.item_type, remarks: form.remarks,
      });
      toast.success('Purchase recorded');
      setShowForm(false);
      setForm(initForm);
      await load();
    } catch { toast.error('Error saving'); }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await vaccinationAPI.update(editId, {
        vaccine_name: editForm.item_name, vaccination_date: editForm.purchase_date,
        cost: parseFloat(editForm.rate || 0), administered_by: editForm.paid,
        batch_no: editForm.bill_code, quantity: editForm.quantity,
        unit: editForm.unit, item_type: editForm.item_type, remarks: editForm.remarks,
      });
      toast.success('Purchase updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this purchase?')) return;
    try { await vaccinationAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      purchase_date: r.vaccination_date || today(), bill_code: r.batch_no || '',
      item_name: r.vaccine_name || '', item_type: r.item_type || 'Fodder',
      quantity: r.quantity || '', unit: r.unit || 'Kg', rate: r.cost || '',
      paid: r.administered_by || 'yes', remarks: r.remarks || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return FIELDS.some(f => {
      if (f.key === 'purchase_date') return String(r.vaccination_date || '').toLowerCase().includes(q);
      if (f.key === 'item_name') return String(r.vaccine_name || '').toLowerCase().includes(q);
      if (f.key === 'rate') return String(r.cost || '').toLowerCase().includes(q);
      if (f.key === 'paid') return String(r.administered_by || '').toLowerCase().includes(q);
      if (f.key === 'bill_code') return String(r.batch_no || '').toLowerCase().includes(q);
      return String(r[f.key] || '').toLowerCase().includes(q);
    });
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,.12)', color: '#a855f7' }}>
            <ShoppingCart size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Purchase</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Track purchases & buy entries</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* Buy Now Button */}
      <motion.button whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} whileTap={{ scale: 0.96 }}
        onClick={() => { setForm(initForm); setShowForm(true); }}
        style={{
          background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
          border: 'none', borderRadius: 12, padding: '12px 22px',
          color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
          boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontFamily: 'inherit',
        }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)' }}>
          <Plus size={16} />
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>Buy Now</div>
          <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>Record a new purchase</div>
        </div>
      </motion.button>

      {/* Premium Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '1200px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                {FIELDS.map(f => (
                  <th key={f.key} className="text-left px-3 py-3 whitespace-nowrap">{f.label}</th>
                ))}
                <th className="text-right px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={FIELDS.length + 1} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,.08)', color: '#a855f7' }}>
                      <Package size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No purchases yet'}</p>
                    <p className="text-sm">Record your first purchase using Buy Now button</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => (
                      <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {f.key === 'item_name' ? (
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(168,85,247,.12)', color: '#a855f7' }}>
                              <Package size={16} />
                            </div>
                            <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.vaccine_name || r.item_name || '-'}</span>
                          </div>
                        ) : f.key === 'purchase_date' ? (
                          r.vaccination_date || '-'
                        ) : f.key === 'bill_code' ? (
                          r.batch_no || '-'
                        ) : f.key === 'item_type' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{
                              background: (r.item_type || 'Fodder') === 'Fodder' ? 'rgba(34,197,94,.1)' : 'rgba(59,130,246,.1)',
                              color: (r.item_type || 'Fodder') === 'Fodder' ? '#16a34a' : '#2563eb',
                            }}>
                            {r.item_type || 'Fodder'}
                          </span>
                        ) : f.key === 'rate' ? (
                          <span className="font-semibold" style={{ color: 'var(--text)' }}>₹{r.cost || '-'}</span>
                        ) : f.key === 'paid' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                            style={{
                              background: (r.administered_by || 'yes') === 'yes' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
                              color: (r.administered_by || 'yes') === 'yes' ? '#16a34a' : '#dc2626',
                            }}>
                            <CreditCard size={12} />
                            {r.administered_by || 'yes'}
                          </span>
                        ) : (r[f.key] || '-')}
                      </td>
                    ))}
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => openEdit(r)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" style={{ color: '#3b82f6' }}>
                          <Edit2 size={15} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(r.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20" style={{ color: '#ef4444' }}>
                          <Trash2 size={15} />
                        </motion.button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Purchase Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Purchase Record</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Purchase Date *</label>
                    <input type="date" className="input-field text-sm" value={form.purchase_date} onChange={e => setForm({...form, purchase_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Code</label>
                    <input className="input-field text-sm" value={form.bill_code} onChange={e => setForm({...form, bill_code: e.target.value})} placeholder="Enter bill code" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Name *</label>
                    <select className="input-field text-sm" value={form.item_name} onChange={e => setForm({...form, item_name: e.target.value})} required>
                      <option value="chokada">chokada</option>
                      <option value="grass">grass</option>
                      <option value="hay">hay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Type</label>
                    <select className="input-field text-sm" value={form.item_type} onChange={e => setForm({...form, item_type: e.target.value})}>
                      <option value="Fodder">Fodder</option>
                      <option value="Product">Product</option>
                      <option value="Supply">Supply</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Quantity *</label>
                    <input className="input-field text-sm" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="Enter quantity" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Unit</label>
                    <select className="input-field text-sm" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}>
                      <option value="Kg">Kg</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Rate (₹) *</label>
                    <input className="input-field text-sm" value={form.rate} onChange={e => setForm({...form, rate: e.target.value})} placeholder="Enter rate" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Paid</label>
                    <select className="input-field text-sm" value={form.paid} onChange={e => setForm({...form, paid: e.target.value})}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remarks</label>
                    <textarea className="input-field text-sm" rows={3} value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} placeholder="Remarks" />
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={18} />}
                    Save
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <>
          <div className="modal-overlay" onClick={() => { setShowEdit(false); setEditId(null); }} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Edit Purchase Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Purchase Date *</label>
                    <input type="date" className="input-field text-sm" value={editForm.purchase_date} onChange={e => setEditForm({...editForm, purchase_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Code</label>
                    <input className="input-field text-sm" value={editForm.bill_code} onChange={e => setEditForm({...editForm, bill_code: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Name *</label>
                    <select className="input-field text-sm" value={editForm.item_name} onChange={e => setEditForm({...editForm, item_name: e.target.value})} required>
                      <option value="chokada">chokada</option>
                      <option value="grass">grass</option>
                      <option value="hay">hay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Type</label>
                    <select className="input-field text-sm" value={editForm.item_type} onChange={e => setEditForm({...editForm, item_type: e.target.value})}>
                      <option value="Fodder">Fodder</option>
                      <option value="Product">Product</option>
                      <option value="Supply">Supply</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Quantity *</label>
                    <input className="input-field text-sm" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Unit</label>
                    <select className="input-field text-sm" value={editForm.unit} onChange={e => setEditForm({...editForm, unit: e.target.value})}>
                      <option value="Kg">Kg</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Rate (₹) *</label>
                    <input className="input-field text-sm" value={editForm.rate} onChange={e => setEditForm({...editForm, rate: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Paid</label>
                    <select className="input-field text-sm" value={editForm.paid} onChange={e => setEditForm({...editForm, paid: e.target.value})}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remarks</label>
                    <textarea className="input-field text-sm" rows={3} value={editForm.remarks} onChange={e => setEditForm({...editForm, remarks: e.target.value})} />
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={18} />}
                    Save Changes
                  </button>
                  <button type="button" onClick={() => { setShowEdit(false); setEditId(null); }} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
