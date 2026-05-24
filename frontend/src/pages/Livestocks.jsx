import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Search, Edit2, Trash2, Activity, Box, Package2, Layers, Users, Truck, HeartPulse, Beef } from 'lucide-react';
import toast from 'react-hot-toast';

const settingSections = [
  { key: 'items', path: '/settings/items', label: 'Items', icon: Box, gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' },
  { key: 'livestocks', path: '/settings/livestocks', label: 'Livestocks', icon: Activity, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
  { key: 'products', path: '/settings/products', label: 'Products', icon: Package2, gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
  { key: 'fodder', path: '/settings/fodder', label: 'Fodder', icon: Layers, gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' },
  { key: 'buyers', path: '/settings/buyers', label: 'Buyers', icon: Users, gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)' },
  { key: 'vendors', path: '/settings/vendors', label: 'Vendors', icon: Truck, gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' },
  { key: 'doctors', path: '/settings/doctors', label: 'Doctors', icon: HeartPulse, gradient: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)' },
];

const initForm = {
  livestock_type: 'Animal', base_fodder_item: 'chokada', livestock_group_name: 'Cow',
  breed: '', milking: 'Yes', delivers: 'Calf', pregnancy_duration: '',
  pregnancy_duration_span: 'Days', daily_feed_count: '',
  feed_time_01: '', feed_time_02: '', feed_time_03: '', feed_time_04: '', feed_time_05: '',
  daily_total_normal_feed_qty: '', daily_total_normal_feed_unit: 'Kg',
  daily_total_pregnant_feed_qty: '', daily_total_pregnant_feed_unit: 'Kg',
  daily_total_calf_feed_qty: '', daily_total_calf_feed_unit: 'Kg',
};

export default function Livestocks() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const rec = { id: Date.now(), ...form };
    setRecords(prev => [rec, ...prev]);
    setShowForm(false);
    setForm(initForm);
    toast.success('Livestock added');
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setRecords(prev => prev.map(r => r.id === editId ? { ...r, ...editForm } : r));
    setShowEdit(false);
    setEditId(null);
    toast.success('Livestock updated');
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this livestock?')) return;
    setRecords(prev => prev.filter(r => r.id !== id));
    toast.success('Deleted');
  };

  const openEdit = (r) => {
    setEditForm({
      livestock_type: r.livestock_type || 'Animal', base_fodder_item: r.base_fodder_item || 'chokada',
      livestock_group_name: r.livestock_group_name || 'Cow', breed: r.breed || '',
      milking: r.milking || 'Yes', delivers: r.delivers || 'Calf',
      pregnancy_duration: r.pregnancy_duration || '', pregnancy_duration_span: r.pregnancy_duration_span || 'Days',
      daily_feed_count: r.daily_feed_count || '',
      feed_time_01: r.feed_time_01 || '', feed_time_02: r.feed_time_02 || '', feed_time_03: r.feed_time_03 || '',
      feed_time_04: r.feed_time_04 || '', feed_time_05: r.feed_time_05 || '',
      daily_total_normal_feed_qty: r.daily_total_normal_feed_qty || '', daily_total_normal_feed_unit: r.daily_total_normal_feed_unit || 'Kg',
      daily_total_pregnant_feed_qty: r.daily_total_pregnant_feed_qty || '', daily_total_pregnant_feed_unit: r.daily_total_pregnant_feed_unit || 'Kg',
      daily_total_calf_feed_qty: r.daily_total_calf_feed_qty || '', daily_total_calf_feed_unit: r.daily_total_calf_feed_unit || 'Kg',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return Object.values(r).some(v => String(v).toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,.12)', color: '#10b981' }}>
            <Activity size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Livestocks</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Manage livestock categories</p>
          </div>
        </div>
        <div className="relative w-full max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>



      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: '1200px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                <th className="text-left px-3 py-3">Group</th>
                <th className="text-left px-3 py-3">Type</th>
                <th className="text-left px-3 py-3">Breed</th>
                <th className="text-left px-3 py-3">Milking</th>
                <th className="text-left px-3 py-3">Delivers</th>
                <th className="text-left px-3 py-3">Preg Dur</th>
                <th className="text-left px-3 py-3">Feed Count</th>
                <th className="text-left px-3 py-3">Normal Feed</th>
                <th className="text-left px-3 py-3">Preg Feed</th>
                <th className="text-left px-3 py-3">Calf Feed</th>
                <th className="text-right px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,.08)', color: '#10b981' }}>
                      <Beef size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No livestocks yet'}</p>
                    <p className="text-sm">Add your first livestock entry above</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id || i}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    <td className="px-3 py-3 text-sm font-medium" style={{ color: 'var(--text)' }}>{r.livestock_group_name || '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{
                          background: (r.livestock_type || 'Animal') === 'Animal' ? 'rgba(34,197,94,.1)' : 'rgba(59,130,246,.1)',
                          color: (r.livestock_type || 'Animal') === 'Animal' ? '#16a34a' : '#2563eb',
                        }}>{r.livestock_type || 'Animal'}</span>
                    </td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.breed || '-'}</td>
                    <td className="px-3 py-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                        style={{
                          background: (r.milking || 'Yes') === 'Yes' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
                          color: (r.milking || 'Yes') === 'Yes' ? '#16a34a' : '#dc2626',
                        }}>{r.milking || 'Yes'}</span>
                    </td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.delivers || '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.pregnancy_duration ? `${r.pregnancy_duration} ${r.pregnancy_duration_span || ''}` : '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.daily_feed_count || '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.daily_total_normal_feed_qty ? `${r.daily_total_normal_feed_qty} ${r.daily_total_normal_feed_unit || ''}` : '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.daily_total_pregnant_feed_qty ? `${r.daily_total_pregnant_feed_qty} ${r.daily_total_pregnant_feed_unit || ''}` : '-'}</td>
                    <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.daily_total_calf_feed_qty ? `${r.daily_total_calf_feed_qty} ${r.daily_total_calf_feed_unit || ''}` : '-'}</td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/30" style={{ color: 'var(--text-soft)' }} title="Edit"><Edit2 size={15} /></button>
                        <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg transition-colors hover:bg-red-100 dark:hover:bg-red-900/30" style={{ color: 'var(--text-soft)' }} title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container" style={{ maxWidth: '800px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Livestock Entry</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Livestock Type</label>
                    <select className="input-field text-sm" value={form.livestock_type} onChange={e => setForm({...form, livestock_type: e.target.value})}>
                      <option value="Animal">Animal</option>
                      <option value="Poultry">Poultry</option>
                      <option value="Sheep">Sheep</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Base Fodder Item</label>
                    <select className="input-field text-sm" value={form.base_fodder_item} onChange={e => setForm({...form, base_fodder_item: e.target.value})}>
                      <option value="chokada">chokada</option>
                      <option value="grass">grass</option>
                      <option value="hay">hay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Group Name</label>
                    <select className="input-field text-sm" value={form.livestock_group_name} onChange={e => setForm({...form, livestock_group_name: e.target.value})}>
                      <option value="Cow">Cow</option>
                      <option value="Buffalo">Buffalo</option>
                      <option value="Goat">Goat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breed</label>
                    <input className="input-field text-sm" value={form.breed} onChange={e => setForm({...form, breed: e.target.value})} placeholder="Enter breed" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Milking</label>
                    <select className="input-field text-sm" value={form.milking} onChange={e => setForm({...form, milking: e.target.value})}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Delivers</label>
                    <select className="input-field text-sm" value={form.delivers} onChange={e => setForm({...form, delivers: e.target.value})}>
                      <option value="Calf">Calf</option>
                      <option value="Foal">Foal</option>
                      <option value="Kid">Kid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Pregnancy Duration</label>
                    <input className="input-field text-sm" value={form.pregnancy_duration} onChange={e => setForm({...form, pregnancy_duration: e.target.value})} placeholder="Duration" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Duration Span</label>
                    <select className="input-field text-sm" value={form.pregnancy_duration_span} onChange={e => setForm({...form, pregnancy_duration_span: e.target.value})}>
                      <option value="Days">Days</option>
                      <option value="Months">Months</option>
                      <option value="Weeks">Weeks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Daily Feed Count</label>
                    <input className="input-field text-sm" value={form.daily_feed_count} onChange={e => setForm({...form, daily_feed_count: e.target.value})} placeholder="Feed count" />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-4">
                  {[1,2,3,4,5].map(i => (
                    <div key={i}>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Feed Time 0{i}</label>
                      <input className="input-field text-sm" value={form[`feed_time_0${i}`]} onChange={e => setForm({...form, [`feed_time_0${i}`]: e.target.value})} placeholder="Time" />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Normal Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={form.daily_total_normal_feed_qty} onChange={e => setForm({...form, daily_total_normal_feed_qty: e.target.value})} placeholder="Qty" />
                      <select className="input-field text-sm w-20" value={form.daily_total_normal_feed_unit} onChange={e => setForm({...form, daily_total_normal_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option>
                        <option value="L">L</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Pregnant Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={form.daily_total_pregnant_feed_qty} onChange={e => setForm({...form, daily_total_pregnant_feed_qty: e.target.value})} placeholder="Qty" />
                      <select className="input-field text-sm w-20" value={form.daily_total_pregnant_feed_unit} onChange={e => setForm({...form, daily_total_pregnant_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option>
                        <option value="L">L</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={form.daily_total_calf_feed_qty} onChange={e => setForm({...form, daily_total_calf_feed_qty: e.target.value})} placeholder="Qty" />
                      <select className="input-field text-sm w-20" value={form.daily_total_calf_feed_unit} onChange={e => setForm({...form, daily_total_calf_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option>
                        <option value="L">L</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> Save</button>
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
          <div className="modal-container" style={{ maxWidth: '800px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Edit Livestock Entry</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Livestock Type</label>
                    <select className="input-field text-sm" value={editForm.livestock_type} onChange={e => setEditForm({...editForm, livestock_type: e.target.value})}>
                      <option value="Animal">Animal</option>
                      <option value="Poultry">Poultry</option>
                      <option value="Sheep">Sheep</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Base Fodder Item</label>
                    <select className="input-field text-sm" value={editForm.base_fodder_item} onChange={e => setEditForm({...editForm, base_fodder_item: e.target.value})}>
                      <option value="chokada">chokada</option>
                      <option value="grass">grass</option>
                      <option value="hay">hay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Group Name</label>
                    <select className="input-field text-sm" value={editForm.livestock_group_name} onChange={e => setEditForm({...editForm, livestock_group_name: e.target.value})}>
                      <option value="Cow">Cow</option>
                      <option value="Buffalo">Buffalo</option>
                      <option value="Goat">Goat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breed</label>
                    <input className="input-field text-sm" value={editForm.breed} onChange={e => setEditForm({...editForm, breed: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Milking</label>
                    <select className="input-field text-sm" value={editForm.milking} onChange={e => setEditForm({...editForm, milking: e.target.value})}>
                      <option value="Yes">Yes</option><option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Delivers</label>
                    <select className="input-field text-sm" value={editForm.delivers} onChange={e => setEditForm({...editForm, delivers: e.target.value})}>
                      <option value="Calf">Calf</option><option value="Foal">Foal</option><option value="Kid">Kid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Pregnancy Duration</label>
                    <input className="input-field text-sm" value={editForm.pregnancy_duration} onChange={e => setEditForm({...editForm, pregnancy_duration: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Duration Span</label>
                    <select className="input-field text-sm" value={editForm.pregnancy_duration_span} onChange={e => setEditForm({...editForm, pregnancy_duration_span: e.target.value})}>
                      <option value="Days">Days</option><option value="Months">Months</option><option value="Weeks">Weeks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Daily Feed Count</label>
                    <input className="input-field text-sm" value={editForm.daily_feed_count} onChange={e => setEditForm({...editForm, daily_feed_count: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-4">
                  {[1,2,3,4,5].map(i => (
                    <div key={i}>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Feed Time 0{i}</label>
                      <input className="input-field text-sm" value={editForm[`feed_time_0${i}`]} onChange={e => setEditForm({...editForm, [`feed_time_0${i}`]: e.target.value})} />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Normal Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={editForm.daily_total_normal_feed_qty} onChange={e => setEditForm({...editForm, daily_total_normal_feed_qty: e.target.value})} />
                      <select className="input-field text-sm w-20" value={editForm.daily_total_normal_feed_unit} onChange={e => setEditForm({...editForm, daily_total_normal_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option><option value="L">L</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Pregnant Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={editForm.daily_total_pregnant_feed_qty} onChange={e => setEditForm({...editForm, daily_total_pregnant_feed_qty: e.target.value})} />
                      <select className="input-field text-sm w-20" value={editForm.daily_total_pregnant_feed_unit} onChange={e => setEditForm({...editForm, daily_total_pregnant_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option><option value="L">L</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Feed Qty</label>
                    <div className="flex gap-2">
                      <input className="input-field text-sm flex-1" value={editForm.daily_total_calf_feed_qty} onChange={e => setEditForm({...editForm, daily_total_calf_feed_qty: e.target.value})} />
                      <select className="input-field text-sm w-20" value={editForm.daily_total_calf_feed_unit} onChange={e => setEditForm({...editForm, daily_total_calf_feed_unit: e.target.value})}>
                        <option value="Kg">Kg</option><option value="L">L</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> Save Changes</button>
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
