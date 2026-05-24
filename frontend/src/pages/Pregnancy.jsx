import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { animalsAPI, pregnancyAPI } from '../services/api';
import { Plus, Save, X, Search, Edit2, Trash2, Calendar, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];

const initForm = {
  animal_id: '', pregnancy_check_date: today(), expected_delivery_date: '',
};

const FIELDS = [
  { key: 'tag_number', label: 'Tag', type: 'text' },
  { key: 'animal_name', label: 'Animal', type: 'text' },
  { key: 'pregnancy_check_date', label: 'PD Date', type: 'date' },
  { key: 'expected_delivery_date', label: 'Calv Due', type: 'date' },
];

export default function Pregnancy() {
  const [records, setRecords] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const [p, a] = await Promise.all([pregnancyAPI.list(), animalsAPI.list({ limit: 200 })]);
      setRecords(p.data.records || []);
      setAnimals(a.data?.animals || []);
    } catch { toast.error('Error loading pregnancy records'); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pregnancyAPI.create({ ...form, animal_id: parseInt(form.animal_id, 10) });
      toast.success('Pregnancy record added');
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
      await pregnancyAPI.update(editId, { ...editForm, animal_id: parseInt(editForm.animal_id, 10) });
      toast.success('Pregnancy record updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await pregnancyAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      animal_id: r.animal_id || '',
      pregnancy_check_date: r.pregnancy_check_date || today(),
      expected_delivery_date: r.expected_delivery_date || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [r.tag_number, r.animal_name, r.pregnancy_check_date, r.expected_delivery_date]
      .some(v => String(v || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,.12)', color: '#a855f7' }}>
            <Calendar size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Pregnancy</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Log pregnancy checks and track calving due dates</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* New Pregnancy Button */}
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
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>New Pregnancy</div>
          <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>Record pregnancy check</div>
        </div>
      </motion.button>

      {/* Premium List Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '800px' }}>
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
                      <Calendar size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">Add your first pregnancy record using the button above</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => {
                      if (f.key === 'tag_number') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <span className="font-mono text-sm font-medium" style={{ color: 'var(--text-soft)' }}>#{r.tag_number || '-'}</span>
                          </td>
                        );
                      }
                      if (f.key === 'animal_name') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(168,85,247,.12)', color: '#a855f7' }}>
                                <Beef size={16} />
                              </div>
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.animal_name || '-'}</span>
                            </div>
                          </td>
                        );
                      }
                      return (
                        <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r[f.key] || '-'}</td>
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

      {/* New Pregnancy Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Pregnancy Record</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={form.animal_id} onChange={e => setForm({...form, animal_id: e.target.value})} required>
                      <option value="">-- Select Tag --</option>
                      {animals.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Name *</label>
                    <select className="input-field text-sm" value={form.animal_id} onChange={e => setForm({...form, animal_id: e.target.value})} required>
                      <option value="">-- Select Name --</option>
                      {animals.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>PD Date *</label>
                    <input type="date" className="input-field text-sm" value={form.pregnancy_check_date} onChange={e => setForm({...form, pregnancy_check_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calv Due Date *</label>
                    <input type="date" className="input-field text-sm" value={form.expected_delivery_date} onChange={e => setForm({...form, expected_delivery_date: e.target.value})} required />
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
                <h2 className="modal-title">Edit Pregnancy Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => setEditForm({...editForm, animal_id: e.target.value})} required>
                      <option value="">-- Select Tag --</option>
                      {animals.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Name *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => setEditForm({...editForm, animal_id: e.target.value})} required>
                      <option value="">-- Select Name --</option>
                      {animals.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>PD Date *</label>
                    <input type="date" className="input-field text-sm" value={editForm.pregnancy_check_date} onChange={e => setEditForm({...editForm, pregnancy_check_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calv Due Date *</label>
                    <input type="date" className="input-field text-sm" value={editForm.expected_delivery_date} onChange={e => setEditForm({...editForm, expected_delivery_date: e.target.value})} required />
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
