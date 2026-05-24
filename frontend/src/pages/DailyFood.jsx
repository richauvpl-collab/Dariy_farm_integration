import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { animalsAPI } from '../services/api';
import { Plus, Save, X, Search, Edit2, Trash2, Apple, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const initForm = {
  name: '', tag_number: '', breed: '', gender: 'female', date_of_birth: '',
  purchase_date: '', purchase_price: '', status: 'active', animal_type: '',
  color: '', weight: '', farm_entry_date: '', milking_now: 'Yes', is_calf: 'No', remarks: '',
};

const FIELDS = [
  { key: 'name', label: 'Name *', type: 'text', placeholder: 'Enter name', required: true },
  { key: 'tag_number', label: 'Tag *', type: 'text', placeholder: 'A-001', required: true },
  { key: 'breed', label: 'Breed *', type: 'text', placeholder: 'Holstein', required: true },
  { key: 'gender', label: 'Gender', type: 'select', options: ['female', 'male'] },
  { key: 'date_of_birth', label: 'DOB', type: 'date' },
  { key: 'purchase_date', label: 'PurchDt', type: 'date' },
  { key: 'purchase_price', label: 'Price(₹)', type: 'number', placeholder: '0' },
  { key: 'status', label: 'Status', type: 'select', options: ['active', 'sold', 'dead'] },
  { key: 'animal_type', label: 'Type', type: 'text', placeholder: 'Cow' },
  { key: 'color', label: 'Color', type: 'text', placeholder: 'Color' },
  { key: 'weight', label: 'Wt(kg)', type: 'number', placeholder: '0' },
  { key: 'farm_entry_date', label: 'EntryDt', type: 'date' },
  { key: 'milking_now', label: 'Milking', type: 'select', options: ['Yes', 'No'] },
  { key: 'is_calf', label: 'Calf', type: 'select', options: ['Yes', 'No'] },
  { key: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Notes' },
];

export default function DailyFood() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    animalsAPI.list({ limit: 200 }).then(res => setRecords(res.data.animals || [])).catch(() => {});
  }, []);

  const refresh = async () => {
    const res = await animalsAPI.list({ limit: 200 });
    setRecords(res.data.animals || []);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await animalsAPI.create(form);
      toast.success('Record added');
      setForm(initForm);
      await refresh();
    } catch (err) { toast.error('Error saving'); }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await animalsAPI.update(editId, editForm);
      toast.success('Record updated');
      setShowEdit(false);
      setEditId(null);
      await refresh();
    } catch (err) { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await animalsAPI.delete(id); toast.success('Deleted'); await refresh(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      name: r.name || '', tag_number: r.tag_number || '', breed: r.breed || '',
      gender: r.gender || 'female', date_of_birth: r.date_of_birth || '',
      purchase_date: r.purchase_date || '', purchase_price: r.purchase_price || '',
      status: r.status || 'active', animal_type: r.animal_type || '', color: r.color || '',
      weight: r.weight || '', farm_entry_date: r.farm_entry_date || '',
      milking_now: r.milking_now || 'Yes', is_calf: r.is_calf || 'No', remarks: r.remarks || '',
    });
    setEditId(r.id || r._id);
    setShowEdit(true);
  };

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const updateEdit = (field, val) => setEditForm(f => ({ ...f, [field]: val }));

  const filtered = records.filter(r =>
    !search || FIELDS.some(f => String(r[f.key] || '').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,.12)', color: '#10b981' }}>
            <Apple size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Daily Food</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Record daily food consumption</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* Premium List Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '1600px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                {FIELDS.map(f => (
                  <th key={f.key} className="text-left px-3 py-3 whitespace-nowrap">{f.label.replace(' *', '')}</th>
                ))}
                <th className="text-right px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={FIELDS.length + 1} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,.08)', color: '#10b981' }}>
                      <Apple size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">No records yet</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => {
                      const val = r[f.key] ?? '-';
                      if (f.key === 'gender') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                              style={{
                                background: r.gender === 'female' ? 'rgba(236,72,153,.1)' : 'rgba(59,130,246,.1)',
                                color: r.gender === 'female' ? '#ec4899' : '#3b82f6'
                              }}>{r.gender}</span>
                          </td>
                        );
                      }
                      if (f.key === 'status') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                              style={{
                                background: r.status === 'active' ? 'rgba(34,197,94,.1)' : r.status === 'sold' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)',
                                color: r.status === 'active' ? '#16a34a' : r.status === 'sold' ? '#d97706' : '#dc2626'
                              }}>
                              <span className="w-1.5 h-1.5 rounded-full" style={{
                                background: r.status === 'active' ? '#22c55e' : r.status === 'sold' ? '#f59e0b' : '#ef4444'
                              }} />
                              {r.status}
                            </span>
                          </td>
                        );
                      }
                      if (f.key === 'name') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(245,158,11,.12)', color: '#d97706' }}>
                                <Beef size={16} />
                              </div>
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.name}</span>
                            </div>
                          </td>
                        );
                      }
                      if (f.key === 'tag_number') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="font-mono text-sm font-medium" style={{ color: 'var(--text-soft)' }}>#{r.tag_number}</span>
                          </td>
                        );
                      }
                      return (
                        <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{val}</td>
                      );
                    })}
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => openEdit(r)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" style={{ color: '#3b82f6' }}>
                          <Edit2 size={15} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(r.id || r._id)}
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

      {/* Edit Modal */}
      {showEdit && (
        <>
          <div className="modal-overlay" onClick={() => { setShowEdit(false); setEditId(null); }} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Edit Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Name *</label>
                    <input className="input-field text-sm" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Tag Number *</label>
                    <input className="input-field text-sm" value={editForm.tag_number} onChange={e => setEditForm({...editForm, tag_number: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breed *</label>
                    <input className="input-field text-sm" value={editForm.breed} onChange={e => setEditForm({...editForm, breed: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Gender</label>
                    <select className="input-field text-sm" value={editForm.gender} onChange={e => setEditForm({...editForm, gender: e.target.value})}>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Date of Birth</label>
                    <input type="date" className="input-field text-sm" value={editForm.date_of_birth} onChange={e => setEditForm({...editForm, date_of_birth: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Purchase Date</label>
                    <input type="date" className="input-field text-sm" value={editForm.purchase_date} onChange={e => setEditForm({...editForm, purchase_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Price</label>
                    <input type="number" className="input-field text-sm" value={editForm.purchase_price} onChange={e => setEditForm({...editForm, purchase_price: e.target.value})} min="0" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Status</label>
                    <select className="input-field text-sm" value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                      <option value="active">Active</option>
                      <option value="sold">Sold</option>
                      <option value="dead">Dead</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Type</label>
                    <input className="input-field text-sm" value={editForm.animal_type} onChange={e => setEditForm({...editForm, animal_type: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Color</label>
                    <input className="input-field text-sm" value={editForm.color} onChange={e => setEditForm({...editForm, color: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Weight</label>
                    <input type="number" className="input-field text-sm" value={editForm.weight} onChange={e => setEditForm({...editForm, weight: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Farm Entry Date</label>
                    <input type="date" className="input-field text-sm" value={editForm.farm_entry_date} onChange={e => setEditForm({...editForm, farm_entry_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Milking Now</label>
                    <select className="input-field text-sm" value={editForm.milking_now} onChange={e => setEditForm({...editForm, milking_now: e.target.value})}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Is Calf</label>
                    <select className="input-field text-sm" value={editForm.is_calf} onChange={e => setEditForm({...editForm, is_calf: e.target.value})}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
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