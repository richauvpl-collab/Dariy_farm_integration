import { useState, useEffect, useMemo } from 'react';
import { breedingAPI, animalsAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Plus, Heart, Save, X, Search, Edit2, Trash2, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];

const initForm = { animal_id: '', breeding_date: today(), sire_info: '', method: 'natural', notes: '' };

const FIELDS = [
  { key: 'breeding_date', label: 'Breed Date', type: 'date' },
  { key: 'animal_name', label: 'Animal', type: 'text' },
  { key: 'method', label: 'Method', type: 'text' },
  { key: 'sire_info', label: 'Sire', type: 'text' },
  { key: 'pregnancy_status', label: 'Status', type: 'text' },
];

export default function Breeding() {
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
      const [r, a] = await Promise.all([breedingAPI.list(), animalsAPI.list({ limit: 200 })]);
      setRecords(r.data.records || []);
      setAnimals(a.data?.animals || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await breedingAPI.create({ ...form, animal_id: parseInt(form.animal_id) });
      toast.success('Breeding record added');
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
      await breedingAPI.update(editId, { ...editForm, animal_id: parseInt(editForm.animal_id) });
      toast.success('Breeding record updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await breedingAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      animal_id: r.animal_id || '',
      breeding_date: r.breeding_date || today(),
      sire_info: r.sire_info || '',
      method: r.method || 'natural',
      notes: r.notes || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const femaleAnimals = useMemo(() => animals.filter(a => a.status === 'active' && a.gender === 'female'), [animals]);

  const getDisplayVal = (r, key) => {
    if (key === 'animal_name') return r.animal_name || `#${r.animal_id || '-'}`;
    if (key === 'method') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
          style={{
            background: r.method === 'artificial' ? 'rgba(99,102,241,.12)' : 'rgba(34,197,94,.12)',
            color: r.method === 'artificial' ? '#6366f1' : '#16a34a',
          }}>{r.method || '-'}</span>
      );
    }
    if (key === 'pregnancy_status') {
      const s = r.pregnancy_status || 'unknown';
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
          style={{
            background: s === 'confirmed' ? 'rgba(34,197,94,.12)' : s === 'suspected' ? 'rgba(245,158,11,.12)' : 'rgba(148,163,184,.15)',
            color: s === 'confirmed' ? '#16a34a' : s === 'suspected' ? '#d97706' : '#64748b',
          }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{
            background: s === 'confirmed' ? '#22c55e' : s === 'suspected' ? '#f59e0b' : '#94a3b8',
          }} />
          {s}
        </span>
      );
    }
    return r[key] || '-';
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [r.breeding_date, r.animal_name, r.method, r.sire_info, r.pregnancy_status, r.notes]
      .some(v => String(v || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(236,72,153,.12)', color: '#ec4899' }}>
            <Heart size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Breeding</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Log entry only after animal heat entry</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* New Breeding Button */}
      <motion.button whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} whileTap={{ scale: 0.96 }}
        onClick={() => { setForm(initForm); setShowForm(true); }}
        style={{
          background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
          border: 'none', borderRadius: 12, padding: '12px 22px',
          color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
          boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontFamily: 'inherit',
        }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)' }}>
          <Plus size={16} />
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>New Breeding</div>
          <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>Record breeding cycle</div>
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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(236,72,153,.08)', color: '#ec4899' }}>
                      <Heart size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">Add your first breeding record using the button above</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => {
                      if (f.key === 'animal_name') {
                        return (
                          <td key={f.key} className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(236,72,153,.12)', color: '#ec4899' }}>
                                <Beef size={16} />
                              </div>
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.animal_name || `#${r.animal_id || '-'}`}</span>
                            </div>
                          </td>
                        );
                      }
                      return (
                        <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                          {getDisplayVal(r, f.key)}
                        </td>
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

      {/* New Breeding Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Breeding Record</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal *</label>
                    <select className="input-field text-sm" value={form.animal_id} onChange={e => setForm({...form, animal_id: e.target.value})} required>
                      <option value="">Select animal</option>
                      {femaleAnimals.map(a => <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breeding Date</label>
                    <input type="date" className="input-field text-sm" value={form.breeding_date} onChange={e => setForm({...form, breeding_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Method</label>
                    <select className="input-field text-sm" value={form.method} onChange={e => setForm({...form, method: e.target.value})}>
                      <option value="natural">Natural</option>
                      <option value="artificial">Artificial Insemination</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sire Info</label>
                    <input className="input-field text-sm" value={form.sire_info} onChange={e => setForm({...form, sire_info: e.target.value})} placeholder="Enter sire info" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Notes</label>
                    <textarea className="input-field text-sm" rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Enter notes" />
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
                <h2 className="modal-title">Edit Breeding Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => setEditForm({...editForm, animal_id: e.target.value})} required>
                      <option value="">Select animal</option>
                      {femaleAnimals.map(a => <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breeding Date</label>
                    <input type="date" className="input-field text-sm" value={editForm.breeding_date} onChange={e => setEditForm({...editForm, breeding_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Method</label>
                    <select className="input-field text-sm" value={editForm.method} onChange={e => setEditForm({...editForm, method: e.target.value})}>
                      <option value="natural">Natural</option>
                      <option value="artificial">Artificial Insemination</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sire Info</label>
                    <input className="input-field text-sm" value={editForm.sire_info} onChange={e => setEditForm({...editForm, sire_info: e.target.value})} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Notes</label>
                    <textarea className="input-field text-sm" rows={3} value={editForm.notes} onChange={e => setEditForm({...editForm, notes: e.target.value})} />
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
