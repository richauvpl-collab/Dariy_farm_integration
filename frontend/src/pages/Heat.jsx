import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { heatAPI, animalsAPI } from '../services/api';
import { Thermometer, Plus, Save, X, Search, Edit2, Trash2, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().slice(0, 10);

const initForm = { animal_id: '', animal_breed: '', heat_date: today() };

const FIELDS = [
  { key: 'animal_id', label: 'AnimalTag *', type: 'select-animal-tag', def: '' },
  { key: 'animal_breed', label: 'Breed', type: 'select-breed', def: '' },
  { key: 'animal_name', label: 'AnimalName *', type: 'select-animal-name', def: '' },
  { key: 'heat_date', label: 'HeatDate *', type: 'date', def: '' },
];

export default function Heat() {
  const [records, setRecords] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const breeds = useMemo(() => [...new Set(animals.map(a => a.breed).filter(Boolean))], [animals]);
  const animalOptions = useMemo(() => animals.filter(a => a.is_active), [animals]);

  const load = async () => {
    const [r, a] = await Promise.all([
      heatAPI.list({ limit: 200 }),
      animalsAPI.list({ limit: 200 }),
    ]);
    setRecords(Array.isArray(r.data?.records) ? r.data.records : Array.isArray(r.data) ? r.data : []);
    setAnimals(a.data?.animals || []);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const handleAnimalChange = (value, setter) => {
    const selected = animals.find(an => String(an.id) === String(value));
    setter(prev => ({ ...prev, animal_id: value, animal_breed: selected?.breed || prev.animal_breed }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await heatAPI.create({
        animal_id: parseInt(form.animal_id, 10),
        animal_breed: form.animal_breed,
        heat_date: form.heat_date,
      });
      toast.success('Heat record added');
      setForm(initForm);
      await load();
    } catch { toast.error('Error saving'); }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await heatAPI.update(editId, {
        animal_id: parseInt(editForm.animal_id, 10),
        animal_breed: editForm.animal_breed,
        heat_date: editForm.heat_date,
      });
      toast.success('Heat record updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await heatAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      animal_id: r.animal_id || '',
      animal_breed: r.animal_breed || '',
      heat_date: r.heat_date || today(),
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const updateEdit = (field, val) => setEditForm(f => ({ ...f, [field]: val }));

  const handleFormAnimal = (value) => handleAnimalChange(value, setForm);
  const handleEditAnimal = (value) => handleAnimalChange(value, (s) => setEditForm(s));

  const renderFieldInput = (f, data, setter, animalChangeHandler) => {
    const val = data[f.key] ?? '';
    if (f.type === 'select-animal-tag') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={val} onChange={e => animalChangeHandler(e.target.value)} required>
          <option value="">--Tag--</option>
          {animalOptions.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
        </select>
      );
    }
    if (f.type === 'select-animal-name') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={data.animal_id} onChange={e => animalChangeHandler(e.target.value)} required>
          <option value="">--Name--</option>
          {animalOptions.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
        </select>
      );
    }
    if (f.type === 'select-breed') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)}>
          <option value="">--Breed--</option>
          {breeds.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      );
    }
    if (f.type === 'date') {
      return <input type="date" className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)} required />;
    }
    return (
      <input type={f.type} className="input-field text-xs py-1 px-1.5" value={val}
        onChange={e => setter(f.key, e.target.value)} required={f.required || false} />
    );
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [r.tag_number, r.animal_name, r.animal_breed, r.heat_date]
      .some(v => String(v || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,.12)', color: '#a855f7' }}>
            <Thermometer size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Heat</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Track heat cycles</p>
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
          <table className="w-full" style={{ minWidth: '900px' }}>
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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,.08)', color: '#a855f7' }}>
                      <Thermometer size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">No heat records yet</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => {
                      if (f.key === 'animal_id') {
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
                      if (f.key === 'heat_date') {
                        return (
                          <td key={f.key} className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.heat_date || '-'}</td>
                        );
                      }
                      return (
                        <td key={f.key} className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r[f.key] || '-'}</td>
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

      {/* Edit Modal */}
      {showEdit && (
        <>
          <div className="modal-overlay" onClick={() => { setShowEdit(false); setEditId(null); }} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Edit Heat Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => handleEditAnimal(e.target.value)} required>
                      <option value="">-- Select Tag --</option>
                      {animalOptions.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Breed</label>
                    <select className="input-field text-sm" value={editForm.animal_breed} onChange={e => updateEdit('animal_breed', e.target.value)}>
                      <option value="">-- Select Breed --</option>
                      {breeds.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Name *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => handleEditAnimal(e.target.value)} required>
                      <option value="">-- Select Name --</option>
                      {animalOptions.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Heat Date *</label>
                    <input type="date" className="input-field text-sm" value={editForm.heat_date} onChange={e => updateEdit('heat_date', e.target.value)} required />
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
