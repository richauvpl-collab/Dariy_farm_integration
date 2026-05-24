import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { milkAPI, animalsAPI } from '../services/api';
import { Plus, Save, X, Search, Edit2, Trash2, Milk, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().slice(0, 10);

const initForm = {
  milk_date: today(),
  animal_id: '', animal_name: '', milk_type: '', quantity_ltr: '',
  unit: 'Litre', session: 'morning', collected_by: '',
  fat_percentage: '', lactose: '', protein: '', acidity: '', snf: '', remarks: '',
};

const readExtra = (notes) => {
  if (!notes) return {};
  try {
    const parsed = JSON.parse(notes);
    return parsed && typeof parsed === 'object' ? parsed : { remarks: notes };
  } catch {
    return { remarks: notes };
  }
};

const toPayload = (data) => ({
  animal_id: parseInt(data.animal_id, 10),
  milk_date: data.milk_date,
  session: data.session,
  quantity_ltr: parseFloat(data.quantity_ltr),
  fat_percentage: data.fat_percentage || null,
  notes: JSON.stringify({
    milk_type: data.milk_type,
    lactose: data.lactose,
    protein: data.protein,
    acidity: data.acidity,
    snf: data.snf,
    unit: data.unit,
    remarks: data.remarks,
    collected_by: data.collected_by,
  }),
});

const FIELDS = [
  { key: 'milk_date', label: 'MilkingDate *', type: 'date', def: '' },
  { key: 'fat_percentage', label: 'Fat%', type: 'number', def: '' },
  { key: 'animal_id', label: 'AnimalTag *', type: 'select-animal-tag', def: '' },
  { key: 'lactose', label: 'Lactose%', type: 'number', def: '' },
  { key: 'animal_name', label: 'AnimalName *', type: 'select-animal-name', def: '' },
  { key: 'protein', label: 'Protein%', type: 'number', def: '' },
  { key: 'milk_type', label: 'MilkType *', type: 'text', def: '' },
  { key: 'acidity', label: 'Acidity%', type: 'number', def: '' },
  { key: 'quantity_ltr', label: 'Quantity *', type: 'number', def: '' },
  { key: 'snf', label: 'SnF%', type: 'number', def: '' },
  { key: 'unit', label: 'Unit', type: 'select', options: ['Kg', 'Litre'], def: 'Litre' },
  { key: 'remarks', label: 'Remarks', type: 'text', def: '' },
  { key: 'session', label: 'TimeOfDay', type: 'select', options: ['morning', 'evening'], def: 'morning' },
  { key: 'collected_by', label: 'CollectedBy', type: 'text', def: '' },
];

export default function DailyMilk() {
  const [records, setRecords] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    const [r, a] = await Promise.all([
      milkAPI.list({ limit: 500 }),
      animalsAPI.list({ limit: 200 }),
    ]);
    setRecords(Array.isArray(r.data?.records) ? r.data.records : Array.isArray(r.data) ? r.data : []);
    setAnimals(a.data?.animals || []);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const refresh = async () => {
    const res = await milkAPI.list({ limit: 500 });
    setRecords(Array.isArray(res.data?.records) ? res.data.records : Array.isArray(res.data) ? res.data : []);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await milkAPI.create(toPayload(form));
      toast.success('Milk record added');
      setForm(initForm);
      await refresh();
    } catch { toast.error('Error saving'); }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await milkAPI.update(editId, toPayload(editForm));
      toast.success('Milk record updated');
      setShowEdit(false);
      setEditId(null);
      await refresh();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await milkAPI.delete(id); toast.success('Deleted'); await refresh(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    const extra = readExtra(r.notes);
    const aid = r.animal_id || '';
    setEditForm({
      milk_date: r.milk_date || today(),
      animal_id: aid, animal_name: aid,
      milk_type: extra.milk_type || '', quantity_ltr: r.quantity_ltr || '',
      unit: extra.unit || 'Litre', session: r.session || 'morning',
      collected_by: extra.collected_by || '',
      fat_percentage: r.fat_percentage || '', lactose: extra.lactose || '',
      protein: extra.protein || '', acidity: extra.acidity || '', snf: extra.snf || '',
      remarks: extra.remarks || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const updateEdit = (field, val) => setEditForm(f => ({ ...f, [field]: val }));

  const animalOptions = animals.filter(a => a.is_active);

  const getVal = (r, key) => {
    if (key === 'animal_id') return r.animal_id;
    if (key === 'animal_name') return r.animal_name;
    if (['milk_type', 'lactose', 'protein', 'acidity', 'snf', 'unit', 'remarks', 'collected_by'].includes(key)) {
      const extra = readExtra(r.notes);
      return extra[key] ?? '-';
    }
    return r[key] ?? '-';
  };

  const renderFieldInput = (f, data, setter) => {
    const val = data[f.key] ?? '';
    if (f.type === 'select') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)}>
          {f.options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
        </select>
      );
    }
    if (f.type === 'select-animal-tag') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)} required>
          <option value="">--Tag--</option>
          {animalOptions.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
        </select>
      );
    }
    if (f.type === 'select-animal-name') {
      return (
        <select className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)} required>
          <option value="">--Name--</option>
          {animalOptions.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
        </select>
      );
    }
    if (f.type === 'date') {
      return <input type="date" className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)} required />;
    }
    return (
      <input type={f.type} className="input-field text-xs py-1 px-1.5" value={val}
        onChange={e => setter(f.key, e.target.value)} placeholder={f.placeholder || ''} required={f.required || false} />
    );
  };

  const getDisplayVal = (r, f) => {
    const raw = getVal(r, f.key);
    if (raw === undefined || raw === null || raw === '') return '-';
    return raw;
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    const extra = readExtra(r.notes);
    return [r.milk_date, r.animal_name, r.tag_number, r.session, r.quantity_ltr, r.fat_percentage,
      r.animal_id, extra.milk_type, extra.lactose, extra.protein, extra.acidity, extra.snf,
      extra.unit, extra.remarks, extra.collected_by,
    ].some(v => String(v || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,.12)', color: '#3b82f6' }}>
            <Milk size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Daily Milk</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Record daily milk production</p>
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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,.08)', color: '#3b82f6' }}>
                      <Milk size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">No milk records yet</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => {
                  const extra = readExtra(r.notes);
                  return (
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
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(59,130,246,.12)', color: '#3b82f6' }}>
                                  <Beef size={16} />
                                </div>
                                <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.animal_name || '-'}</span>
                              </div>
                            </td>
                          );
                        }
                        if (f.key === 'session') {
                          return (
                            <td key={f.key} className="px-3 py-3">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                                style={{
                                  background: r.session === 'morning' ? 'rgba(250,204,21,.15)' : 'rgba(99,102,241,.12)',
                                  color: r.session === 'morning' ? '#ca8a04' : '#6366f1',
                                }}>{r.session || '-'}</span>
                            </td>
                          );
                        }
                        if (f.key === 'milk_date') {
                          return <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.milk_date || '-'}</td>;
                        }
                        if (f.key === 'fat_percentage') {
                          return <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.fat_percentage || '-'}</td>;
                        }
                        if (f.key === 'quantity_ltr') {
                          return (
                            <td key={f.key} className="px-3 py-3 text-sm font-medium whitespace-nowrap" style={{ color: 'var(--text)' }}>
                              {r.quantity_ltr ? `${r.quantity_ltr} ${extra.unit || 'L'}` : '-'}
                            </td>
                          );
                        }
                        return (
                          <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                            {getDisplayVal(r, f)}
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
                  );
                })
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
                <h2 className="modal-title">Edit Milk Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {FIELDS.filter(f => !['unit', 'session', 'collected_by', 'remarks'].includes(f.key) || f.key === 'unit' || f.key === 'session' || f.key === 'collected_by' || f.key === 'remarks').map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{f.label} {f.required ? '*' : ''}</label>
                      {f.type === 'select' ? (
                        <select className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)}>
                          {f.options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                        </select>
                      ) : f.type === 'select-animal-tag' ? (
                        <select className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} required>
                          <option value="">-- Select Tag --</option>
                          {animalOptions.map(a => <option key={`tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
                        </select>
                      ) : f.type === 'select-animal-name' ? (
                        <select className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} required>
                          <option value="">-- Select Name --</option>
                          {animalOptions.map(a => <option key={`name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
                        </select>
                      ) : (
                        <input type={f.type} className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} required={f.required || false} />
                      )}
                    </div>
                  ))}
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
