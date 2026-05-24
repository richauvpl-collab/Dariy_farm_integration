import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { animalsAPI } from '../services/api';
import { Search, Save, X, Beef, List, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const initialForm = { name: '', tag_number: '', breed: '', animal_type: '', gender: 'female', date_of_birth: '', purchase_date: '', farm_entry_date: '', purchase_price: '', weight: '', color: '', milking_now: 'Yes', is_calf: 'No', remarks: '', status: 'active' };

export default function RegisterAnimal() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [animals, setAnimals] = useState([]);
  const [search, setSearch] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    animalsAPI.list({}).then(res => setAnimals(res.data.animals || [])).catch(() => {});
  }, []);

  const refreshList = async () => {
    const res = await animalsAPI.list({});
    setAnimals(res.data.animals || []);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await animalsAPI.create(form);
      toast.success('Animal registered');
      setForm(initialForm);
      await refreshList();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error registering');
    }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await animalsAPI.update(editId, editForm);
      toast.success('Animal updated');
      setShowEditModal(false);
      setEditId(null);
      await refreshList();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error updating');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this animal?')) return;
    try { await animalsAPI.delete(id); toast.success('Deleted'); await refreshList(); }
    catch { toast.error('Error deleting'); }
  };

  const toYesNo = (val, def) => {
    if (val === true || val === 'Yes' || val === 'yes' || val === 1 || val === '1') return 'Yes';
    if (val === false || val === 'No' || val === 'no' || val === 0 || val === '0') return 'No';
    return def;
  };

  const openEdit = (a) => {
    setEditForm({
      name: a.name || '', tag_number: a.tag_number || '', breed: a.breed || '',
      animal_type: a.animal_type || '', gender: a.gender || 'female',
      date_of_birth: a.date_of_birth || '', purchase_date: a.purchase_date || '',
      farm_entry_date: a.farm_entry_date || a.purchase_date || '',
      purchase_price: a.purchase_price || '', weight: a.weight || '',
      color: a.color || '',
      milking_now: toYesNo(a.milking_now, 'Yes'),
      is_calf: toYesNo(a.is_calf, 'No'),
      remarks: a.remarks || '', status: a.status || 'active'
    });
    setEditId(a.id);
    setShowEditModal(true);
  };

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const updateEdit = (field, value) => setEditForm(f => ({ ...f, [field]: value }));

  const filtered = animals.filter(a =>
    !search || a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.tag_number?.toLowerCase().includes(search.toLowerCase())
  );

  const fields = [
    { key: 'tag_number', label: 'Tag *', type: 'text', placeholder: 'A-001', required: true },
    { key: 'name', label: 'Name *', type: 'text', placeholder: 'Name', required: true },
    { key: 'breed', label: 'Breed *', type: 'text', placeholder: 'Holstein', required: true },
    { key: 'animal_type', label: 'Type', type: 'text', placeholder: 'Cow' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['female', 'male'] },
    { key: 'color', label: 'Color', type: 'text', placeholder: 'Color' },
    { key: 'weight', label: 'Wt(kg)', type: 'number', placeholder: '0' },
    { key: 'date_of_birth', label: 'DOB', type: 'date' },
    { key: 'purchase_date', label: 'PurchDt', type: 'date' },
    { key: 'farm_entry_date', label: 'EntryDt', type: 'date' },
    { key: 'purchase_price', label: 'Price(₹)', type: 'number', placeholder: '0' },
    { key: 'milking_now', label: 'Milking', type: 'select', options: ['Yes', 'No'] },
    { key: 'is_calf', label: 'Calf', type: 'select', options: ['Yes', 'No'] },
    { key: 'status', label: 'Status', type: 'select', options: ['active', 'sold', 'dead'] },
    { key: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Notes' },
  ];

  const editFields = [
    { key: 'name', label: 'Name *', type: 'text', placeholder: 'Name', required: true, col: 'col-span-6' },
    { key: 'tag_number', label: 'Tag Number *', type: 'text', placeholder: 'A-001', required: true, col: 'col-span-3' },
    { key: 'breed', label: 'Breed *', type: 'text', placeholder: 'Holstein', required: true, col: 'col-span-3' },
    { key: 'animal_type', label: 'Animal Type', type: 'text', placeholder: 'Cow', col: 'col-span-2' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['female', 'male'], col: 'col-span-2' },
    { key: 'color', label: 'Color', type: 'text', placeholder: 'Color', col: 'col-span-2' },
    { key: 'date_of_birth', label: 'Date of Birth', type: 'date', col: 'col-span-3' },
    { key: 'purchase_date', label: 'Purchase Date', type: 'date', col: 'col-span-3' },
    { key: 'farm_entry_date', label: 'Farm Entry Date', type: 'date', col: 'col-span-3' },
    { key: 'purchase_price', label: 'Purchase Price (₹)', type: 'number', placeholder: '0', col: 'col-span-3' },
    { key: 'weight', label: 'Weight (Kg)', type: 'number', placeholder: '0', col: 'col-span-2' },
    { key: 'milking_now', label: 'Milking Now', type: 'select', options: ['Yes', 'No'], col: 'col-span-2' },
    { key: 'is_calf', label: 'Is Calf', type: 'select', options: ['Yes', 'No'], col: 'col-span-2' },
    { key: 'status', label: 'Status', type: 'select', options: ['active', 'sold', 'dead'], col: 'col-span-2' },
    { key: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Optional notes...', col: 'col-span-6' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/animals')} className="p-2 rounded-xl hover:bg-black/[.04] dark:hover:bg-white/[.04] transition-all" style={{ color: 'var(--text-soft)' }}>
            <List size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Register Animal</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Add new animals or manage existing</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search name or tag..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* Animals List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '1600px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                {fields.map(f => (
                  <th key={f.key} className="text-left px-3 py-3 whitespace-nowrap">{f.label.replace(' *', '')}</th>
                ))}
                <th className="text-right px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={fields.length + 1} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(22,163,74,.08)', color: 'var(--primary)' }}>
                      <Beef size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No animals yet'}</p>
                    <p className="text-sm">No animals yet</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map(a => (
                  <tr key={a.id}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {fields.map(f => {
                      const val = a[f.key] ?? '-';
                      if (f.key === 'gender') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                              style={{
                                background: a.gender === 'female' ? 'rgba(236,72,153,.1)' : 'rgba(59,130,246,.1)',
                                color: a.gender === 'female' ? '#ec4899' : '#3b82f6'
                              }}>
                              {a.gender}
                            </span>
                          </td>
                        );
                      }
                      if (f.key === 'status') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                              style={{
                                background: a.status === 'active' ? 'rgba(34,197,94,.1)' : a.status === 'sold' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)',
                                color: a.status === 'active' ? '#16a34a' : a.status === 'sold' ? '#d97706' : '#dc2626'
                              }}>
                              <span className="w-1.5 h-1.5 rounded-full" style={{
                                background: a.status === 'active' ? '#22c55e' : a.status === 'sold' ? '#f59e0b' : '#ef4444'
                              }} />
                              {a.status}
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
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{a.name}</span>
                            </div>
                          </td>
                        );
                      }
                      if (f.key === 'tag_number') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="font-mono text-sm font-medium" style={{ color: 'var(--text-soft)' }}>#{a.tag_number}</span>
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
                          onClick={() => openEdit(a)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" style={{ color: '#3b82f6' }}>
                          <Edit2 size={15} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(a.id)}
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
      {showEditModal && (
        <>
          <div className="modal-overlay" onClick={() => { setShowEditModal(false); setEditId(null); }} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Edit Animal</h2>
                <button onClick={() => { setShowEditModal(false); setEditId(null); }} className="modal-close-btn">
                  <X size={28} />
                </button>
              </div>

              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-6 gap-4">
                  {editFields.map(f => (
                    <div key={f.key} className={f.col || 'col-span-3'}>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{f.label}</label>
                      {f.type === 'select' ? (
                        <select className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)}>
                          {f.options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                        </select>
                      ) : f.type === 'date' ? (
                        <input type="date" className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} />
                      ) : f.type === 'number' ? (
                        <input type="number" className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} placeholder={f.placeholder || ''} min="0" />
                      ) : (
                        <input type="text" className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} placeholder={f.placeholder || ''} required={f.required || false} />
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={18} />}
                    {saving ? 'Saving...' : 'Update Animal'}
                  </button>
                  <button type="button" onClick={() => { setShowEditModal(false); setEditId(null); }} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
