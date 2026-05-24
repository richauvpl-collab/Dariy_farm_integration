import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { catalogueAPI } from '../services/api';
import { Book, Plus, Save, X, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const initForm = {
  animal_type: '', protein: '', animal_breed: '', acidity: '',
  milk_type: '', snf: '', fat: '', remarks: '', lactose: '', protein_secondary: '',
};

const FIELDS = [
  { key: 'animal_type', label: 'AnimalType', type: 'text', def: '' },
  { key: 'protein', label: 'Protein%', type: 'number', def: '' },
  { key: 'animal_breed', label: 'AnimalBreed', type: 'text', def: '' },
  { key: 'acidity', label: 'Acidity%', type: 'number', def: '' },
  { key: 'milk_type', label: 'MilkType', type: 'text', def: '' },
  { key: 'snf', label: 'SnF%', type: 'number', def: '' },
  { key: 'fat', label: 'Fat%', type: 'number', def: '' },
  { key: 'remarks', label: 'Remarks', type: 'text', def: '' },
  { key: 'lactose', label: 'Lactose%', type: 'number', def: '' },
  { key: 'protein_secondary', label: 'Protein2%', type: 'number', def: '' },
];

export default function Catalogue() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    const res = await catalogueAPI.list({});
    setItems(res.data.records || []);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await catalogueAPI.create(form);
      toast.success('Catalogue saved');
      setForm(initForm);
      await load();
    } catch { toast.error('Error saving catalogue'); }
    setSaving(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await catalogueAPI.update(editId, editForm);
      toast.success('Catalogue updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await catalogueAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    setEditForm({
      animal_type: r.animal_type || '', protein: r.protein || '',
      animal_breed: r.animal_breed || '', acidity: r.acidity || '',
      milk_type: r.milk_type || '', snf: r.snf || '', fat: r.fat || '',
      remarks: r.remarks || '', lactose: r.lactose || '', protein_secondary: r.protein_secondary || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const updateEdit = (field, val) => setEditForm(f => ({ ...f, [field]: val }));

  const renderFieldInput = (f, data, setter) => {
    const val = data[f.key] ?? '';
    if (f.type === 'textarea') {
      return <textarea className="input-field text-xs py-1 px-1.5" value={val} onChange={e => setter(f.key, e.target.value)} />;
    }
    return (
      <input type={f.type} className="input-field text-xs py-1 px-1.5" value={val}
        onChange={e => setter(f.key, e.target.value)} placeholder={f.placeholder || ''} />
    );
  };

  const filtered = items.filter(item => {
    if (!search) return true;
    const q = search.toLowerCase();
    return FIELDS.some(f => String(item[f.key] || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,.12)', color: '#6366f1' }}>
            <Book size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Catalogue</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Manage animal catalogue</p>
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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,.08)', color: '#6366f1' }}>
                      <Book size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No items yet'}</p>
                    <p className="text-sm">No catalogue entries yet</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((item, i) => (
                  <tr key={item.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    {FIELDS.map(f => (
                      <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {item[f.key] || '-'}
                      </td>
                    ))}
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => openEdit(item)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" style={{ color: '#3b82f6' }}>
                          <Edit2 size={15} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(item.id)}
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
                <h2 className="modal-title">Edit Catalogue Entry</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {FIELDS.map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{f.label}</label>
                      <input type={f.type} className="input-field text-sm" value={editForm[f.key]} onChange={e => updateEdit(f.key, e.target.value)} />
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
