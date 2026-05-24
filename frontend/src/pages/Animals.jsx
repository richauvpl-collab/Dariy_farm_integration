import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { animalsAPI, milkAPI, heatAPI, catalogueAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, ChevronLeft, ChevronRight, Beef, Milk, Activity, Sparkles, CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';

const initialForm = { name: '', tag_number: '', breed: '', animal_type: '', gender: 'female', date_of_birth: '', purchase_date: '', farm_entry_date: '', purchase_price: '', weight: '', color: '', milking_now: 'Yes', is_calf: 'No', remarks: '', status: 'active' };

const ACTION_TABS = ['Register', 'Daily Milk', 'Daily Food', 'Heat', 'Catalogue'];

const initialMilkForm = {
  milking_date: '', animal_tag: '', animal_name: '', milk_type: '', quantity: '',
  unit: 'Kg', time_of_day: 'Morning', collected_by: '', fat: '', lactose: '', protein: '', acidity: '', snf: '', remarks: ''
};
const initialHeatForm = { animal_tag: '', animal_name: '', animal_breed: '', heat_date: '' };
const initialCatalogueForm = {
  animal_type: '', animal_breed: '', milk_type: '', fat: '', lactose: '', protein: '', acidity: '', snf: '', remarks: ''
};

const actionBtnMeta = {
  Register: { icon: Sparkles, gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', desc: 'Add new animal' },
  'Daily Milk': { icon: Milk, gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', desc: 'Record milk yield' },
  'Daily Food': { icon: Activity, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', desc: 'Log feed intake' },
  Heat: { icon: CalendarDays, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', desc: 'Track heat cycles' },
  Catalogue: { icon: Search, gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', desc: 'Browse catalogue' },
};

export default function Animals() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [breedFilter, setBreedFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [activeAction, setActiveAction] = useState('Register');
  const [milkForm, setMilkForm] = useState(initialMilkForm);
  const [heatForm, setHeatForm] = useState(initialHeatForm);
  const [catalogueForm, setCatalogueForm] = useState(initialCatalogueForm);
  const navigate = useNavigate();

  const handleHeatSubmit = async (e) => {
    e.preventDefault();
    try { await heatAPI.create(heatForm); toast.success('Heat record saved'); setHeatForm(initialHeatForm); setShowForm(false); }
    catch (err) { toast.error(err.response?.data?.error || 'Error saving heat'); }
  };
  const handleCatalogueSubmit = async (e) => {
    e.preventDefault();
    try { await catalogueAPI.create(catalogueForm); toast.success('Catalogue saved'); setCatalogueForm(initialCatalogueForm); setShowForm(false); }
    catch (err) { toast.error(err.response?.data?.error || 'Error saving catalogue'); }
  };
  const handleMilkSubmit = async (e) => {
    e.preventDefault();
    try { await milkAPI.create(milkForm); toast.success('Milk entry saved'); setMilkForm(initialMilkForm); setShowForm(false); }
    catch (err) { toast.error(err.response?.data?.error || 'Error saving milk'); }
  };

  const load = async (p = page) => {
    setLoading(true);
    try { const res = await animalsAPI.list({ search, breed: breedFilter, page: p }); setAnimals(res.data.animals || []); setTotal(res.data.total || 0); }
    catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, breedFilter, page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await animalsAPI.update(editing, form); toast.success('Animal updated'); }
      else { await animalsAPI.create(form); toast.success('Animal added'); }
      setShowForm(false); setEditing(null); setForm(initialForm);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this animal?')) return;
    try { await animalsAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Error deleting'); }
  };

  const edit = (a) => {
    setForm({
      name: a.name, tag_number: a.tag_number, breed: a.breed, animal_type: a.animal_type || '',
      gender: a.gender, date_of_birth: a.date_of_birth || '', purchase_date: a.purchase_date || '',
      farm_entry_date: a.farm_entry_date || a.purchase_date || '', purchase_price: a.purchase_price || '',
      weight: a.weight || '', color: a.color || '',
      milking_now: a.milking_now ? 'Yes' : (a.milking_now === false ? 'No' : 'Yes'),
      is_calf: a.is_calf ? 'Yes' : (a.is_calf === false ? 'No' : 'No'),
      remarks: a.remarks || '', status: a.status
    });
    setEditing(a.id);
    setActiveAction('Register');
    setShowForm(true);
  };

  const pages = Math.ceil(total / 10);

  const activeCount = animals.filter(a => a.status === 'active').length;
  const soldCount = animals.filter(a => a.status === 'sold').length;
  const deadCount = animals.filter(a => a.status === 'dead').length;

  const statCards = [
    { label: 'Total Cattle', value: total, icon: Beef, color: '#3b82f6', bg: 'rgba(59,130,246,.1)' },
    { label: 'Active', value: activeCount, icon: Beef, color: '#22c55e', bg: 'rgba(34,197,94,.1)' },
    { label: 'Sold', value: soldCount, icon: Beef, color: '#f59e0b', bg: 'rgba(245,158,11,.1)' },
    { label: 'Deceased', value: deadCount, icon: Beef, color: '#8b5cf6', bg: 'rgba(139,92,246,.1)' },
  ];

  const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

  const handleActionClick = (action) => {
    if (action === 'Register') { setEditing(null); setForm(initialForm); }
    setActiveAction(action);
    setShowForm(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="animals-page">

      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="animals-header-panel flex items-start justify-between flex-wrap gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--white)' }}>Herd Management</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.72)' }}>{total} animals registered on your farm</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial="hidden" animate="show" className="grid grid-cols-4 gap-4 mb-5">
        {statCards.map((s, i) => (
          <motion.div key={i} variants={fadeUp} className="animal-stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="animal-stat-icon" style={{ background: s.bg, color: s.color }}>
                <s.icon size={16} />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{s.label}</span>
            </div>
            <div className="text-2xl font-extrabold" style={{ color: 'var(--text)', letterSpacing: '-0.03em' }}>{s.value}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Action Buttons */}
      <motion.div initial="hidden" animate="show" className="flex flex-wrap gap-3 mb-5">
        {ACTION_TABS.map((a) => {
          const meta = actionBtnMeta[a];
          const Icon = meta.icon;
          return (
            <motion.button key={a} whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} whileTap={{ scale: 0.96 }}
              onClick={() => handleActionClick(a)}
              style={{
                background: meta.gradient, border: 'none', borderRadius: 12, padding: '12px 22px',
                color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontFamily: 'inherit', position: 'relative', overflow: 'hidden'
              }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)' }}>
                <Icon size={16} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>{a}</div>
                <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>{meta.desc}</div>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      {/* ── Modal Overlay ── */}
      {showForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowForm(false); setEditing(null); setForm(initialForm); } }}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="card" style={{ maxWidth: 720, width: '90%', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
              <Beef size={20} style={{ color: '#f59e0b' }} />
              {editing ? 'Edit Animal' : activeAction}
            </h3>
            <button onClick={() => { setShowForm(false); setEditing(null); setForm(initialForm); }}
              className="p-1.5 rounded-lg hover:bg-black/[.04] dark:hover:bg-white/[.04]" style={{ color: 'var(--text-soft)' }}>
              <X size={18} />
            </button>
          </div>

          {activeAction === 'Daily Milk' ? (
            <form onSubmit={handleMilkSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Milking Date *</label><input type="date" className="input-field" value={milkForm.milking_date} onChange={e => setMilkForm({...milkForm, milking_date: e.target.value})} required /></div>
                <div><label className="block text-sm font-medium mb-1">Fat(%)</label><input className="input-field" value={milkForm.fat} onChange={e => setMilkForm({...milkForm, fat: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Tag *</label><select className="input-field" value={milkForm.animal_tag} onChange={e => setMilkForm({...milkForm, animal_tag: e.target.value})} required><option value="">-- Select Tag --</option>{animals.map(a => <option key={a.id} value={a.tag_number}>{a.tag_number}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Lactose(%)</label><input className="input-field" value={milkForm.lactose} onChange={e => setMilkForm({...milkForm, lactose: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Name *</label><select className="input-field" value={milkForm.animal_name} onChange={e => setMilkForm({...milkForm, animal_name: e.target.value})} required><option value="">-- Select Name --</option>{animals.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Protein(%)</label><input className="input-field" value={milkForm.protein} onChange={e => setMilkForm({...milkForm, protein: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Milk Type *</label><input className="input-field" value={milkForm.milk_type} onChange={e => setMilkForm({...milkForm, milk_type: e.target.value})} required /></div>
                <div><label className="block text-sm font-medium mb-1">Acidity(%)</label><input className="input-field" value={milkForm.acidity} onChange={e => setMilkForm({...milkForm, acidity: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Quantity *</label><input type="number" className="input-field" value={milkForm.quantity} onChange={e => setMilkForm({...milkForm, quantity: e.target.value})} required /></div>
                <div><label className="block text-sm font-medium mb-1">SnF(%)</label><input className="input-field" value={milkForm.snf} onChange={e => setMilkForm({...milkForm, snf: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Unit</label><select className="input-field" value={milkForm.unit} onChange={e => setMilkForm({...milkForm, unit: e.target.value})}><option>Kg</option><option>Litre</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Remarks</label><input className="input-field" value={milkForm.remarks} onChange={e => setMilkForm({...milkForm, remarks: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Time of Day</label><select className="input-field" value={milkForm.time_of_day} onChange={e => setMilkForm({...milkForm, time_of_day: e.target.value})}><option>Morning</option><option>Evening</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Collected by</label><input className="input-field" value={milkForm.collected_by} onChange={e => setMilkForm({...milkForm, collected_by: e.target.value})} /></div>
              </div>
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}><button type="submit" className="btn-primary flex-1">Save</button><button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button></div>
            </form>
          ) : activeAction === 'Heat' ? (
            <form onSubmit={handleHeatSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Tag *</label><select className="input-field" value={heatForm.animal_tag} onChange={e => setHeatForm({...heatForm, animal_tag: e.target.value})} required><option value="">-- Select Tag --</option>{animals.map(a => <option key={a.id} value={a.tag_number}>{a.tag_number}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Animal Breed</label><select className="input-field" value={heatForm.animal_breed} onChange={e => setHeatForm({...heatForm, animal_breed: e.target.value})}><option value="">-- Select Breed --</option>{[...new Set(animals.map(a => a.breed).filter(Boolean))].map(b => <option key={b} value={b}>{b}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Name *</label><select className="input-field" value={heatForm.animal_name} onChange={e => setHeatForm({...heatForm, animal_name: e.target.value})} required><option value="">-- Select Name --</option>{animals.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Heat Date *</label><input type="date" className="input-field" value={heatForm.heat_date} onChange={e => setHeatForm({...heatForm, heat_date: e.target.value})} required /></div>
              </div>
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}><button type="submit" className="btn-primary flex-1">Save</button><button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button></div>
            </form>
          ) : activeAction === 'Catalogue' ? (
            <form onSubmit={handleCatalogueSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Type</label><input className="input-field" value={catalogueForm.animal_type} onChange={e => setCatalogueForm({...catalogueForm, animal_type: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Protein (%)</label><input className="input-field" value={catalogueForm.protein} onChange={e => setCatalogueForm({...catalogueForm, protein: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Animal Breed</label><input className="input-field" value={catalogueForm.animal_breed} onChange={e => setCatalogueForm({...catalogueForm, animal_breed: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Acidity (%)</label><input className="input-field" value={catalogueForm.acidity} onChange={e => setCatalogueForm({...catalogueForm, acidity: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Milk Type</label><input className="input-field" value={catalogueForm.milk_type} onChange={e => setCatalogueForm({...catalogueForm, milk_type: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">SnF (%)</label><input className="input-field" value={catalogueForm.snf} onChange={e => setCatalogueForm({...catalogueForm, snf: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Fat (%)</label><input className="input-field" value={catalogueForm.fat} onChange={e => setCatalogueForm({...catalogueForm, fat: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Remarks</label><input className="input-field" value={catalogueForm.remarks} onChange={e => setCatalogueForm({...catalogueForm, remarks: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Lactose (%)</label><input className="input-field" value={catalogueForm.lactose} onChange={e => setCatalogueForm({...catalogueForm, lactose: e.target.value})} /></div>
              </div>
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}><button type="submit" className="btn-primary flex-1">Save</button><button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button></div>
            </form>
          ) : (
            /* Register / Edit Animal */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Name *</label><input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Enter name" required /></div>
                <div><label className="block text-sm font-medium mb-1">Tag Number *</label><input className="input-field" value={form.tag_number} onChange={e => setForm({...form, tag_number: e.target.value})} placeholder="e.g. A-001" required /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Breed *</label><input className="input-field" value={form.breed} onChange={e => setForm({...form, breed: e.target.value})} placeholder="e.g. Holstein" required /></div>
                <div><label className="block text-sm font-medium mb-1">Gender</label><select className="input-field" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}><option value="female">Female</option><option value="male">Male</option></select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Date of Birth</label><input type="date" className="input-field" value={form.date_of_birth} onChange={e => setForm({...form, date_of_birth: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Purchase Date</label><input type="date" className="input-field" value={form.purchase_date} onChange={e => setForm({...form, purchase_date: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Price (₹)</label><input type="number" className="input-field" value={form.purchase_price} onChange={e => setForm({...form, purchase_price: e.target.value})} placeholder="0" min="0" /></div>
                <div><label className="block text-sm font-medium mb-1">Status</label><select className="input-field" value={form.status} onChange={e => setForm({...form, status: e.target.value})}><option value="active">Active</option><option value="sold">Sold</option><option value="dead">Dead</option></select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Weight (Kg)</label><input type="number" className="input-field" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Remarks</label><input className="input-field" value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Animal Type</label><input className="input-field" value={form.animal_type} onChange={e => setForm({...form, animal_type: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Color</label><input className="input-field" value={form.color} onChange={e => setForm({...form, color: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Milking Now</label><select className="input-field" value={form.milking_now} onChange={e => setForm({...form, milking_now: e.target.value})}><option value="Yes">Yes</option><option value="No">No</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Is Calf</label><select className="input-field" value={form.is_calf} onChange={e => setForm({...form, is_calf: e.target.value})}><option value="Yes">Yes</option><option value="No">No</option></select></div>
              </div>
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <button type="submit" className="btn-primary flex-1">{editing ? 'Update' : 'Register'}</button>
                <button type="button" onClick={() => { setForm(initialForm); setEditing(null); setShowForm(false); }} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          )}
        </motion.div>
        </motion.div>
      )}

      {/* Search & Filter */}
      <motion.div initial="hidden" animate="show" className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }} />
          <input className="input-field pl-9" placeholder="Search by name or tag..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-soft)' }}><X size={14} /></button>}
        </div>
        <select className="input-field w-auto" value={breedFilter} onChange={e => { setBreedFilter(e.target.value); setPage(1); }}>
          <option value="">All Breeds</option>
          {[...new Set(animals.map(a => a.breed).filter(Boolean))].map(b => <option key={b}>{b}</option>)}
        </select>
      </motion.div>

      {/* Premium Table */}
      <motion.div initial="hidden" animate="show" className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                <th className="text-left px-4 py-3">Tag</th>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Breed</th>
                <th className="text-left px-4 py-3">Gender</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    {[1,2,3,4,5,6].map(j => (
                      <td key={j} className="px-4 py-3"><div className="h-4 rounded" style={{ width: j === 4 ? '50%' : '65%', background: 'var(--border)' }} /></td>
                    ))}
                  </tr>
                ))
              ) : animals.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(22,163,74,.08)', color: 'var(--primary)' }}>
                      <Beef size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>No animals found</p>
                    <p className="text-sm">Add your first animal to start tracking</p>
                    <button className="btn-primary mt-2" onClick={() => handleActionClick('Register')}>
                      <Plus size={14} /> Add Animal
                    </button>
                  </div>
                </td></tr>
              ) : (
                animals.map((a, i) => (
                  <tr key={a.id}
                    className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                    style={{ borderColor: 'var(--border)' }}>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium" style={{ color: 'var(--text-soft)' }}>#{a.tag_number}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(245,158,11,.12)', color: '#d97706' }}>
                          <Beef size={16} />
                        </div>
                        <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{a.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{a.breed || '-'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                        style={{
                          background: a.gender === 'female' ? 'rgba(236,72,153,.1)' : 'rgba(59,130,246,.1)',
                          color: a.gender === 'female' ? '#ec4899' : '#3b82f6'
                        }}>
                        {a.gender}
                      </span>
                    </td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => edit(a)}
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
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Page {page} of {pages} · {total} total</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary p-2"><ChevronLeft size={16} /></button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-secondary p-2"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </motion.div>

    </motion.div>
  );
}