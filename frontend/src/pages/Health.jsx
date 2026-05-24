import { useState, useEffect } from 'react';
import { healthAPI, breedingAPI, pregnancyAPI, animalsAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Plus, Activity, Save, X, Search, Edit2, Trash2, Beef, Heart, Calendar, Book } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];

const initForm = {
  health_date: today(), animal_id: '', doctor_name: '', symptoms: '',
  remedy_taken: '', remedy_suggested: '', estimated_cost: '', doctor_charges: '',
  paid: 'yes', remarks: '',
};

const initPregnancyForm = {
  animal_id: '', pregnancy_check_date: today(), expected_delivery_date: '',
};

const healthTabs = [
  { key: 'Health Log', label: 'Health Log', icon: Activity, gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', desc: 'Record health issues' },
  { key: 'Breeding', label: 'Breeding', icon: Heart, gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', desc: 'Track breeding cycles' },
  { key: 'Pregnancy', label: 'Pregnancy', icon: Calendar, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', desc: 'Monitor pregnancies' },
  { key: 'Calved', label: 'Calved', icon: Book, gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', desc: 'View calvings' },
];

const FIELDS = [
  { key: 'health_date', label: 'Date', type: 'date' },
  { key: 'animal_name', label: 'Animal', type: 'text' },
  { key: 'doctor_name', label: 'Doctor', type: 'text' },
  { key: 'symptoms', label: 'Symptoms', type: 'text' },
  { key: 'remedy_taken', label: 'RemedyTaken', type: 'text' },
  { key: 'remedy_suggested', label: 'RemedySuggested', type: 'text' },
  { key: 'estimated_cost', label: 'EstCost(₹)', type: 'text' },
  { key: 'doctor_charges', label: 'DrCharges(₹)', type: 'text' },
  { key: 'paid', label: 'Paid', type: 'text' },
  { key: 'remarks', label: 'Remarks', type: 'text' },
];

export default function Health() {
  const [records, setRecords] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(initForm);
  const [breedingForm, setBreedingForm] = useState({
    animal_id: '', breeding_date: today(), method: 'natural', sire_info: '', notes: '',
  });
  const [pregnancyForm, setPregnancyForm] = useState(initPregnancyForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showBreedingForm, setShowBreedingForm] = useState(false);
  const [showCalvedForm, setShowCalvedForm] = useState(false);
  const [calvedForm, setCalvedForm] = useState({
    calving_date: today(), animal_id: '', calf_count: '1', calf_gender: 'female',
    calf_weight: '', delivery_type: 'normal', assistance: 'no',
    dam_condition: 'healthy', calf_condition: 'healthy', vet_name: '', remarks: '',
    health_date: today(), doctor_name: '', symptoms: '', remedy_taken: '',
    remedy_suggested: '', estimated_cost: '', doctor_charges: '', paid: 'yes',
    breeding_date: today(), method: 'natural', sire_info: '', breeding_notes: '',
    pregnancy_check_date: '', expected_delivery_date: '',
  });
  const [showPregnancyForm, setShowPregnancyForm] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const [r, a] = await Promise.all([healthAPI.list({ limit: 200 }), animalsAPI.list({ limit: 200 })]);
      setRecords(r.data.records || []);
      setAnimals(a.data?.animals || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await healthAPI.create({ ...form, animal_id: parseInt(form.animal_id), notes: form.remarks });
      toast.success('Health record added');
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
      await healthAPI.update(editId, { ...editForm, animal_id: parseInt(editForm.animal_id), notes: editForm.remarks });
      toast.success('Health record updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await healthAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const handleBreedingSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await breedingAPI.create({ ...breedingForm, animal_id: parseInt(breedingForm.animal_id) });
      toast.success('Breeding record added');
      setShowBreedingForm(false);
      setBreedingForm({ animal_id: '', breeding_date: today(), method: 'natural', sire_info: '', notes: '' });
      await load();
    } catch { toast.error('Error saving breeding'); }
    setSaving(false);
  };

  const handlePregnancySubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pregnancyAPI.create({
        animal_id: parseInt(pregnancyForm.animal_id),
        pregnancy_check_date: pregnancyForm.pregnancy_check_date,
        expected_delivery_date: pregnancyForm.expected_delivery_date,
      });
      toast.success('Pregnancy record added');
      setShowPregnancyForm(false);
      setPregnancyForm(initPregnancyForm);
      await load();
    } catch { toast.error('Error saving pregnancy'); }
    setSaving(false);
  };

  const handleCalvedSubmit = async (e) => {
    e.preventDefault();
    const selected = animals.find(a => String(a.id) === String(calvedForm.animal_id));
    const animalId = parseInt(calvedForm.animal_id);
    try {
      const promises = [];
      if (calvedForm.symptoms || calvedForm.doctor_name) {
        promises.push(healthAPI.create({
          health_date: calvedForm.health_date, animal_id: animalId,
          doctor_name: calvedForm.doctor_name, symptoms: calvedForm.symptoms,
          remedy_taken: calvedForm.remedy_taken, remedy_suggested: calvedForm.remedy_suggested,
          estimated_cost: calvedForm.estimated_cost, doctor_charges: calvedForm.doctor_charges,
          paid: calvedForm.paid, notes: calvedForm.remarks,
        }));
      }
      if (calvedForm.breeding_date) {
        promises.push(breedingAPI.create({
          animal_id: animalId, breeding_date: calvedForm.breeding_date,
          method: calvedForm.method, sire_info: calvedForm.sire_info, notes: calvedForm.breeding_notes,
        }));
      }
      if (calvedForm.pregnancy_check_date) {
        promises.push(pregnancyAPI.create({
          animal_id: animalId,
          pregnancy_check_date: calvedForm.pregnancy_check_date,
          expected_delivery_date: calvedForm.expected_delivery_date,
        }));
      }
      await Promise.all(promises);
      const newRecord = { id: Date.now(), ...calvedForm, animal_name: selected?.name || '', animal_tag: selected?.tag_number || '' };
      setRecords(prev => [newRecord, ...prev]);
      setShowCalvedForm(false);
      setCalvedForm({
        calving_date: today(), animal_id: '', calf_count: '1', calf_gender: 'female',
        calf_weight: '', delivery_type: 'normal', assistance: 'no',
        dam_condition: 'healthy', calf_condition: 'healthy', vet_name: '', remarks: '',
        health_date: today(), doctor_name: '', symptoms: '', remedy_taken: '',
        remedy_suggested: '', estimated_cost: '', doctor_charges: '', paid: 'yes',
        breeding_date: today(), method: 'natural', sire_info: '', breeding_notes: '',
        pregnancy_check_date: '', expected_delivery_date: '',
      });
      toast.success('Comprehensive calving record saved');
      await load();
    } catch { toast.error('Error saving comprehensive record'); }
  };

  const openEdit = (r) => {
    setEditForm({
      health_date: r.health_date || today(), animal_id: r.animal_id || '',
      doctor_name: r.doctor_name || '', symptoms: r.symptoms || r.diagnosis || '',
      remedy_taken: r.remedy_taken || '', remedy_suggested: r.remedy_suggested || '',
      estimated_cost: r.estimated_cost || '', doctor_charges: r.doctor_charges || '',
      paid: r.paid || 'yes', remarks: r.remarks || r.notes || '',
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const getDisplayVal = (r, key) => {
    if (key === 'animal_name') return r.animal_name || `#${r.animal_id || '-'}`;
    if (key === 'symptoms') return r.symptoms || r.diagnosis || '-';
    if (key === 'remedy_taken') return r.remedy_taken || '-';
    if (key === 'remedy_suggested') return r.remedy_suggested || '-';
    if (key === 'estimated_cost') return r.estimated_cost || '-';
    if (key === 'doctor_charges') return r.doctor_charges || '-';
    if (key === 'remarks') return r.remarks || r.notes || '-';
    if (key === 'paid') {
      const v = r.paid || '';
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
          style={{
            background: v === 'yes' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
            color: v === 'yes' ? '#16a34a' : '#dc2626',
          }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: v === 'yes' ? '#22c55e' : '#ef4444' }} />
          {v || '-'}
        </span>
      );
    }
    return r[key] || '-';
  };

  const handleTabClick = (tab) => {
    if (tab.key === 'Calved') { setShowCalvedForm(true); return; }
    if (tab.key === 'Health Log') { setForm(initForm); setShowForm(true); return; }
    if (tab.key === 'Breeding') { setBreedingForm({ animal_id: '', breeding_date: today(), method: 'natural', sire_info: '', notes: '' }); setShowBreedingForm(true); return; }
    if (tab.key === 'Pregnancy') { setPregnancyForm(initPregnancyForm); setShowPregnancyForm(true); return; }
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return FIELDS.some(f => {
      if (f.key === 'symptoms') return String(r.symptoms || r.diagnosis || '').toLowerCase().includes(q);
      if (f.key === 'remarks') return String(r.remarks || r.notes || '').toLowerCase().includes(q);
      return String(r[f.key] || '').toLowerCase().includes(q);
    });
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444' }}>
            <Activity size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Health Care</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Track animal health & treatments</p>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {healthTabs.map(tab => {
          const Icon = tab.icon;
          return (
            <motion.button key={tab.key} whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} whileTap={{ scale: 0.96 }}
              onClick={() => handleTabClick(tab)}
              style={{
                background: tab.gradient, border: 'none', borderRadius: 12, padding: '12px 22px',
                color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontFamily: 'inherit', position: 'relative', overflow: 'hidden'
              }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)' }}>
                <Icon size={16} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>{tab.label}</div>
                <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>{tab.desc}</div>
              </div>
            </motion.button>
          );
        })}
      </div>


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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,.08)', color: '#ef4444' }}>
                      <Activity size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">Add your first health record using Health Log button</p>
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
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444' }}>
                                <Beef size={16} />
                              </div>
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.animal_name || `#${r.animal_id || '-'}`}</span>
                            </div>
                          </td>
                        );
                      }
                      if (f.key === 'health_date') {
                        return <td key={f.key} className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.health_date || '-'}</td>;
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

      {/* Health Log Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Health Record</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Health Issue Date</label>
                    <input type="date" className="input-field text-sm" value={form.health_date} onChange={e => setForm({...form, health_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={form.animal_id} onChange={e => setForm({...form, animal_id: e.target.value})} required>
                      <option value="">Select animal</option>
                      {animals.map(a => <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Name *</label>
                    <input className="input-field text-sm" value={form.doctor_name} onChange={e => setForm({...form, doctor_name: e.target.value})} placeholder="Enter doctor name" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Estimated Cost (₹)</label>
                    <input className="input-field text-sm" value={form.estimated_cost} onChange={e => setForm({...form, estimated_cost: e.target.value})} placeholder="Enter estimated cost" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Symptoms *</label>
                    <textarea className="input-field text-sm" rows={2} value={form.symptoms} onChange={e => setForm({...form, symptoms: e.target.value})} placeholder="Enter symptoms" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Taken</label>
                    <textarea className="input-field text-sm" rows={2} value={form.remedy_taken} onChange={e => setForm({...form, remedy_taken: e.target.value})} placeholder="Enter remedy taken" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Suggested</label>
                    <textarea className="input-field text-sm" rows={2} value={form.remedy_suggested} onChange={e => setForm({...form, remedy_suggested: e.target.value})} placeholder="Enter remedy suggested" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Charges (₹)</label>
                    <input className="input-field text-sm" value={form.doctor_charges} onChange={e => setForm({...form, doctor_charges: e.target.value})} placeholder="Enter doctor charges" />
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
                    <textarea className="input-field text-sm" rows={2} value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} placeholder="Enter remarks" />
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
                <h2 className="modal-title">Edit Health Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Health Issue Date</label>
                    <input type="date" className="input-field text-sm" value={editForm.health_date} onChange={e => setEditForm({...editForm, health_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={editForm.animal_id} onChange={e => setEditForm({...editForm, animal_id: e.target.value})} required>
                      <option value="">Select animal</option>
                      {animals.map(a => <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Name *</label>
                    <input className="input-field text-sm" value={editForm.doctor_name} onChange={e => setEditForm({...editForm, doctor_name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Estimated Cost (₹)</label>
                    <input className="input-field text-sm" value={editForm.estimated_cost} onChange={e => setEditForm({...editForm, estimated_cost: e.target.value})} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Symptoms *</label>
                    <textarea className="input-field text-sm" rows={2} value={editForm.symptoms} onChange={e => setEditForm({...editForm, symptoms: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Taken</label>
                    <textarea className="input-field text-sm" rows={2} value={editForm.remedy_taken} onChange={e => setEditForm({...editForm, remedy_taken: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Suggested</label>
                    <textarea className="input-field text-sm" rows={2} value={editForm.remedy_suggested} onChange={e => setEditForm({...editForm, remedy_suggested: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Charges (₹)</label>
                    <input className="input-field text-sm" value={editForm.doctor_charges} onChange={e => setEditForm({...editForm, doctor_charges: e.target.value})} />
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
                    <textarea className="input-field text-sm" rows={2} value={editForm.remarks} onChange={e => setEditForm({...editForm, remarks: e.target.value})} />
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

      {/* Breeding Modal */}
      {showBreedingForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowBreedingForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Breeding Record</h2>
                <button onClick={() => setShowBreedingForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleBreedingSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal *</label>
                    <select className="input-field text-sm" value={breedingForm.animal_id} onChange={e => setBreedingForm({...breedingForm, animal_id: e.target.value})} required>
                      <option value="">Select animal</option>
                      {animals.filter(a => a.status === 'active' && a.gender === 'female').map(a => (
                        <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breeding Date</label>
                    <input type="date" className="input-field text-sm" value={breedingForm.breeding_date} onChange={e => setBreedingForm({...breedingForm, breeding_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Method</label>
                    <select className="input-field text-sm" value={breedingForm.method} onChange={e => setBreedingForm({...breedingForm, method: e.target.value})}>
                      <option value="natural">Natural</option>
                      <option value="artificial">Artificial Insemination</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sire Info</label>
                    <input className="input-field text-sm" value={breedingForm.sire_info} onChange={e => setBreedingForm({...breedingForm, sire_info: e.target.value})} placeholder="Enter sire information" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Notes</label>
                    <textarea className="input-field text-sm" rows={3} value={breedingForm.notes} onChange={e => setBreedingForm({...breedingForm, notes: e.target.value})} placeholder="Enter notes" />
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={18} />}
                    Save
                  </button>
                  <button type="button" onClick={() => setShowBreedingForm(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Pregnancy Modal */}
      {showPregnancyForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowPregnancyForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Pregnancy Record</h2>
                <button onClick={() => setShowPregnancyForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handlePregnancySubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                    <select className="input-field text-sm" value={pregnancyForm.animal_id} onChange={e => setPregnancyForm({...pregnancyForm, animal_id: e.target.value})} required>
                      <option value="">-- Select Tag --</option>
                      {animals.map(a => <option key={`preg-tag-${a.id}`} value={a.id}>#{a.tag_number}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Name *</label>
                    <select className="input-field text-sm" value={pregnancyForm.animal_id} onChange={e => setPregnancyForm({...pregnancyForm, animal_id: e.target.value})} required>
                      <option value="">-- Select Name --</option>
                      {animals.map(a => <option key={`preg-name-${a.id}`} value={a.id}>{a.name || `#${a.tag_number}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>PD Date *</label>
                    <input type="date" className="input-field text-sm" value={pregnancyForm.pregnancy_check_date} onChange={e => setPregnancyForm({...pregnancyForm, pregnancy_check_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calv Due Date *</label>
                    <input type="date" className="input-field text-sm" value={pregnancyForm.expected_delivery_date} onChange={e => setPregnancyForm({...pregnancyForm, expected_delivery_date: e.target.value})} required />
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={18} />}
                    Save
                  </button>
                  <button type="button" onClick={() => setShowPregnancyForm(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Calved Modal — combined health+breeding+pregnancy+calving */}
      {showCalvedForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowCalvedForm(false)} />
          <div className="modal-container" style={{ maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Comprehensive Calving Record</h2>
                <button onClick={() => setShowCalvedForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleCalvedSubmit}>
                {/* === Health Log Section === */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#ef4444' }}>
                    <Activity size={18} /> Health Log
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Health Issue Date</label>
                      <input type="date" className="input-field text-sm" value={calvedForm.health_date} onChange={e => setCalvedForm({...calvedForm, health_date: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Name</label>
                      <input className="input-field text-sm" value={calvedForm.doctor_name} onChange={e => setCalvedForm({...calvedForm, doctor_name: e.target.value})} placeholder="Doctor name" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Symptoms</label>
                      <textarea className="input-field text-sm" rows={2} value={calvedForm.symptoms} onChange={e => setCalvedForm({...calvedForm, symptoms: e.target.value})} placeholder="Symptoms" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Taken</label>
                      <textarea className="input-field text-sm" rows={2} value={calvedForm.remedy_taken} onChange={e => setCalvedForm({...calvedForm, remedy_taken: e.target.value})} placeholder="Remedy taken" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remedy Suggested</label>
                      <textarea className="input-field text-sm" rows={2} value={calvedForm.remedy_suggested} onChange={e => setCalvedForm({...calvedForm, remedy_suggested: e.target.value})} placeholder="Remedy suggested" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Est. Cost (₹)</label>
                      <input className="input-field text-sm" value={calvedForm.estimated_cost} onChange={e => setCalvedForm({...calvedForm, estimated_cost: e.target.value})} placeholder="Cost" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Doctor Charges (₹)</label>
                      <input className="input-field text-sm" value={calvedForm.doctor_charges} onChange={e => setCalvedForm({...calvedForm, doctor_charges: e.target.value})} placeholder="Charges" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Paid</label>
                      <select className="input-field text-sm" value={calvedForm.paid} onChange={e => setCalvedForm({...calvedForm, paid: e.target.value})}>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* === Breeding Section === */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#db2777' }}>
                    <Heart size={18} /> Breeding
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breeding Date</label>
                      <input type="date" className="input-field text-sm" value={calvedForm.breeding_date} onChange={e => setCalvedForm({...calvedForm, breeding_date: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Method</label>
                      <select className="input-field text-sm" value={calvedForm.method} onChange={e => setCalvedForm({...calvedForm, method: e.target.value})}>
                        <option value="natural">Natural</option>
                        <option value="artificial">Artificial Insemination</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sire Info</label>
                      <input className="input-field text-sm" value={calvedForm.sire_info} onChange={e => setCalvedForm({...calvedForm, sire_info: e.target.value})} placeholder="Sire info" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Breeding Notes</label>
                      <textarea className="input-field text-sm" rows={2} value={calvedForm.breeding_notes} onChange={e => setCalvedForm({...calvedForm, breeding_notes: e.target.value})} placeholder="Breeding notes" />
                    </div>
                  </div>
                </div>

                {/* === Pregnancy Section === */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#9333ea' }}>
                    <Calendar size={18} /> Pregnancy
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>PD Check Date</label>
                      <input type="date" className="input-field text-sm" value={calvedForm.pregnancy_check_date} onChange={e => setCalvedForm({...calvedForm, pregnancy_check_date: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Expected Delivery Date</label>
                      <input type="date" className="input-field text-sm" value={calvedForm.expected_delivery_date} onChange={e => setCalvedForm({...calvedForm, expected_delivery_date: e.target.value})} />
                    </div>
                  </div>
                </div>

                {/* === Calved Section === */}
                <div className="mb-4">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#d97706' }}>
                    <Book size={18} /> Calving Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calving Date *</label>
                      <input type="date" className="input-field text-sm" value={calvedForm.calving_date} onChange={e => setCalvedForm({...calvedForm, calving_date: e.target.value})} required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Tag *</label>
                      <select className="input-field text-sm" value={calvedForm.animal_id} onChange={e => setCalvedForm({...calvedForm, animal_id: e.target.value})} required>
                        <option value="">-- Select Tag --</option>
                        {animals.map(a => <option key={a.id} value={a.id}>{a.name} (#{a.tag_number})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Animal Name *</label>
                      <select className="input-field text-sm" value={calvedForm.animal_id} onChange={e => setCalvedForm({...calvedForm, animal_id: e.target.value})} required>
                        <option value="">-- Select Name --</option>
                        {animals.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Veterinarian</label>
                      <input className="input-field text-sm" value={calvedForm.vet_name} onChange={e => setCalvedForm({...calvedForm, vet_name: e.target.value})} placeholder="Enter vet name" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Count *</label>
                      <input type="number" min="1" className="input-field text-sm" value={calvedForm.calf_count} onChange={e => setCalvedForm({...calvedForm, calf_count: e.target.value})} required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Gender</label>
                      <select className="input-field text-sm" value={calvedForm.calf_gender} onChange={e => setCalvedForm({...calvedForm, calf_gender: e.target.value})}>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Weight (kg)</label>
                      <input type="number" className="input-field text-sm" value={calvedForm.calf_weight} onChange={e => setCalvedForm({...calvedForm, calf_weight: e.target.value})} placeholder="Weight" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Delivery Type</label>
                      <select className="input-field text-sm" value={calvedForm.delivery_type} onChange={e => setCalvedForm({...calvedForm, delivery_type: e.target.value})}>
                        <option value="normal">Normal</option>
                        <option value="assisted">Assisted</option>
                        <option value="caesarean">Caesarean</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Assistance</label>
                      <select className="input-field text-sm" value={calvedForm.assistance} onChange={e => setCalvedForm({...calvedForm, assistance: e.target.value})}>
                        <option value="no">No</option>
                        <option value="yes">Yes</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Dam Condition</label>
                      <select className="input-field text-sm" value={calvedForm.dam_condition} onChange={e => setCalvedForm({...calvedForm, dam_condition: e.target.value})}>
                        <option value="healthy">Healthy</option>
                        <option value="weak">Weak</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Calf Condition</label>
                      <select className="input-field text-sm" value={calvedForm.calf_condition} onChange={e => setCalvedForm({...calvedForm, calf_condition: e.target.value})}>
                        <option value="healthy">Healthy</option>
                        <option value="weak">Weak</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remarks</label>
                      <textarea className="input-field text-sm" rows={3} value={calvedForm.remarks} onChange={e => setCalvedForm({...calvedForm, remarks: e.target.value})} placeholder="Notes" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> Save Comprehensive Record</button>
                  <button type="button" onClick={() => setShowCalvedForm(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
