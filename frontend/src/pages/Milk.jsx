import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { milkAPI, animalsAPI } from '../services/api';
import { Plus, Save, X, Search, Edit2, Trash2, Milk as MilkIcon, Beef, FileText, Book, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().slice(0, 10);

const initForm = {
  entry_date: today(), item_name: '', item_type: 'Fodder', category: '', sub_category: 'default',
  quantity: '', unit: 'Kg', batch_code: '', supplier: '', donor: '',
  supplier_type: 'Vendor', bill_code: '', bill_date: '', remarks: '',
  animal_id: '', quantity_ltr: '', session: 'morning', milk_date: today(),
};

const TAB_ACTIONS = [
  { key: 'Entry', label: 'Entry', icon: Plus, path: '/milk' },
  { key: 'View', label: 'View', icon: FileText, path: '/milk/view' },
  { key: 'Products Log', label: 'Products Log', icon: Book, path: '/milk/products-log' },
  { key: 'Donations Log', label: 'Donations Log', icon: DollarSign, path: '/milk/donations-log' },
];

const readExtra = (notes) => {
  if (!notes) return {};
  try {
    const parsed = JSON.parse(notes);
    return parsed && typeof parsed === 'object' ? parsed : { remarks: notes };
  } catch {
    return { remarks: notes };
  }
};

export default function Milk() {
  const [records, setRecords] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(initForm);
  const [editForm, setEditForm] = useState(initForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Entry');
  const location = useLocation();
  const navigate = useNavigate();

  const animalOptions = useMemo(() => animals.filter(a => a.is_active), [animals]);

  useEffect(() => {
    if (location.pathname.endsWith('/products-log')) setActiveTab('Products Log');
    else if (location.pathname.endsWith('/donations-log')) setActiveTab('Donations Log');
    else if (location.pathname.endsWith('/view')) setActiveTab('View');
    else setActiveTab('Entry');
  }, [location.pathname]);

  const pageSubtitle = activeTab === 'Products Log' ? 'Browse all product stock records and categories'
    : activeTab === 'Donations Log' ? 'View donation stock records'
    : activeTab === 'View' ? 'Browse stock records with view fields only'
    : 'Record daily stock entries';

  const isViewMode = activeTab === 'View';
  const isDonationMode = activeTab === 'Donations Log';
  const isLogMode = activeTab === 'Products Log' || isDonationMode;
  const viewColumns = [
    { label: 'Entry Date', key: 'entry_date' },
    { label: 'Item Name', key: 'item_name' },
    { label: 'Category', key: 'category' },
    { label: 'Batch Code', key: 'batch_code' },
    { label: 'Stock Quantity', key: 'quantity' },
    { label: 'Total Available Quantity', key: 'quantity_ltr' },
    { label: 'Item Type', key: 'item_type' },
    { label: 'Bill Date', key: 'bill_date' },
    { label: 'Bill Code', key: 'bill_code' },
  ];
  const donationColumns = [
    { label: 'Entry Date', key: 'entry_date' },
    { label: 'Item Name', key: 'item_name' },
    { label: 'Category', key: 'category' },
    { label: 'Donor', key: 'donor' },
    { label: 'Stock Quantity', key: 'quantity' },
    { label: 'Item Type', key: 'item_type' },
    { label: 'Bill Date', key: 'bill_date' },
  ];

  const handleActionClick = (tab) => {
    setActiveTab(tab.key);
    if (tab.key === 'Entry') {
      setForm(initForm);
      setShowForm(true);
      navigate('/milk');
    } else {
      setShowForm(false);
      navigate(tab.path);
    }
  };

  const load = async () => {
    try {
      const [r, a] = await Promise.all([
        milkAPI.list({ limit: 500 }),
        animalsAPI.list({ limit: 200 }),
      ]);
      setRecords(Array.isArray(r.data?.records) ? r.data.records : Array.isArray(r.data) ? r.data : []);
      setAnimals(a.data?.animals || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await milkAPI.create({
        ...form,
        quantity: parseFloat(form.quantity) || 0,
        quantity_ltr: parseFloat(form.quantity_ltr) || 0,
        animal_id: form.animal_id ? parseInt(form.animal_id) : null,
      });
      toast.success('Stock record added');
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
      await milkAPI.update(editId, {
        ...editForm,
        quantity: parseFloat(editForm.quantity) || 0,
        quantity_ltr: parseFloat(editForm.quantity_ltr) || 0,
        animal_id: editForm.animal_id ? parseInt(editForm.animal_id) : null,
      });
      toast.success('Record updated');
      setShowEdit(false);
      setEditId(null);
      await load();
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await milkAPI.delete(id); toast.success('Deleted'); await load(); }
    catch { toast.error('Error deleting'); }
  };

  const openEdit = (r) => {
    const extra = readExtra(r.notes);
    setEditForm({
      entry_date: r.milk_date || today(), item_name: r.item_name || '',
      item_type: r.item_type || 'Fodder', category: r.category || '', sub_category: r.sub_category || 'default',
      quantity: r.quantity || '', unit: r.unit || 'Kg',
      batch_code: r.batch_code || '', supplier: r.supplier || '', donor: r.donor || extra.donor || '',
      supplier_type: r.supplier_type || 'Vendor', bill_code: r.bill_code || '',
      bill_date: r.bill_date || '', remarks: extra.remarks || '',
      animal_id: r.animal_id || '', quantity_ltr: r.quantity_ltr || '',
      session: r.session || 'morning', milk_date: r.milk_date || today(),
    });
    setEditId(r.id);
    setShowEdit(true);
  };

  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    const extra = readExtra(r.notes);
    return [r.id, r.milk_date, r.entry_date, r.tag_number, r.animal_name, r.session,
      r.item_name, r.item_type, r.category, r.sub_category, r.batch_code, r.quantity, r.quantity_ltr,
      r.unit, r.supplier, r.donor, r.supplier_type, r.bill_code, r.bill_date,
      r.recorded_by_name, r.created_at, extra.remarks]
      .some(v => String(v || '').toLowerCase().includes(q));
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,.12)', color: '#3b82f6' }}>
            <MilkIcon size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Stock</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{pageSubtitle}</p>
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
        {TAB_ACTIONS.map(tab => {
          const Icon = tab.icon;
          const isActive = tab.key === activeTab;
          const gradient = tab.key === 'Entry' ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
            : tab.key === 'View' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            : tab.key === 'Products Log' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
            : 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)';
          const desc = tab.key === 'Entry' ? 'Add stock record'
            : tab.key === 'View' ? 'View records'
            : tab.key === 'Products Log' ? 'Product entries'
            : 'Donation entries';
          return (
            <motion.button key={tab.key} whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} whileTap={{ scale: 0.96 }}
              onClick={() => handleActionClick(tab)}
              style={{
                background: gradient, border: 'none', borderRadius: 12, padding: '12px 22px',
                color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: isActive ? '0 10px 30px rgba(0,0,0,0.2)' : '0 4px 14px rgba(0,0,0,0.1)',
                opacity: isActive ? 1 : 0.95,
                fontFamily: 'inherit', position: 'relative', overflow: 'hidden'
              }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)' }}>
                <Icon size={16} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.01em' }}>{tab.label}</div>
                <div style={{ fontSize: 11, opacity: 0.75, marginTop: 1 }}>{desc}</div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Premium List Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: isViewMode || isDonationMode ? '1200px' : '2100px' }}>
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wider" style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                {isViewMode ? (
                  viewColumns.map(col => (
                    <th key={col.key} className={`text-left px-3 py-3 whitespace-nowrap ${col.key === 'quantity' || col.key === 'quantity_ltr' ? 'text-right' : ''}`}>
                      {col.label}
                    </th>
                  ))
                ) : isDonationMode ? (
                  donationColumns.map(col => (
                    <th key={col.key} className={`text-left px-3 py-3 whitespace-nowrap ${col.key === 'quantity' ? 'text-right' : ''}`}>
                      {col.label}
                    </th>
                  ))
                ) : (
                  <>
                    <th className="text-left px-3 py-3 whitespace-nowrap">ID</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Entry Date</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Item Name</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Category</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Sub Category</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Batch Code</th>
                    <th className="text-right px-3 py-3 whitespace-nowrap">Stock Qty</th>
                    <th className="text-right px-3 py-3 whitespace-nowrap">Total Qty</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Item Type</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Bill Date</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Bill Code</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Supplier</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Supplier Type</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Session</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Tag</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Animal</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Recorded By</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Created At</th>
                    <th className="text-left px-3 py-3 whitespace-nowrap">Remarks</th>
                    <th className="text-right px-3 py-3">Actions</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={isViewMode ? viewColumns.length : isDonationMode ? donationColumns.length : 20} className="text-center py-16" style={{ color: 'var(--text-soft)' }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,.08)', color: '#3b82f6' }}>
                      <MilkIcon size={28} />
                    </div>
                    <p className="font-semibold text-base" style={{ color: 'var(--text)' }}>{search ? 'No matches found' : 'No records yet'}</p>
                    <p className="text-sm">Add your first record using the New Entry button</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r, i) => {
                  const extra = readExtra(r.notes);
                  return (
                    <tr key={r.id || i}
                      className="border-t transition-colors hover:bg-black/[.02] dark:hover:bg-white/[.02]"
                      style={{ borderColor: 'var(--border)' }}>
                      {isViewMode ? (
                        <>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.entry_date || r.milk_date || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_name || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.category || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.batch_code || '-'}</td>
                          <td className="px-3 py-3 text-sm font-medium text-right" style={{ color: 'var(--text)' }}>{r.quantity != null ? `${r.quantity} ${r.unit || ''}` : '-'}</td>
                          <td className="px-3 py-3 text-sm font-medium text-right" style={{ color: 'var(--text)' }}>{r.quantity_ltr != null ? `${r.quantity_ltr} L` : '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_type || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.bill_date || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.bill_code || '-'}</td>
                        </>
                      ) : isDonationMode ? (
                        <>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.entry_date || r.milk_date || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_name || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.category || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.donor || '-'}</td>
                          <td className="px-3 py-3 text-sm font-medium text-right" style={{ color: 'var(--text)' }}>{r.quantity != null ? `${r.quantity} ${r.unit || ''}` : '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_type || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.bill_date || '-'}</td>
                        </>
                      ) : (
                        <>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.id || '-'}</td>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.entry_date || r.milk_date || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_name || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.category || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.sub_category || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.batch_code || '-'}</td>
                          <td className="px-3 py-3 text-sm font-medium text-right" style={{ color: 'var(--text)' }}>{r.quantity != null ? `${r.quantity} ${r.unit || ''}` : '-'}</td>
                          <td className="px-3 py-3 text-sm font-medium text-right" style={{ color: 'var(--text)' }}>{r.quantity_ltr != null ? `${r.quantity_ltr} L` : '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.item_type || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.bill_date || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.bill_code || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.supplier || '-'}</td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.supplier_type || '-'}</td>
                          <td className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                              style={{
                                background: r.session === 'morning' ? 'rgba(250,204,21,.15)' : 'rgba(99,102,241,.12)',
                                color: r.session === 'morning' ? '#ca8a04' : '#6366f1',
                              }}>{r.session || '-'}</span>
                          </td>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.tag_number ? `#${r.tag_number}` : '-'}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(59,130,246,.12)', color: '#3b82f6' }}>
                                <Beef size={16} />
                              </div>
                              <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{r.animal_name || `#${r.animal_id || '-'}`}</span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{r.recorded_by_name || '-'}</td>
                          <td className="px-3 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{r.created_at ? new Date(r.created_at).toLocaleString() : '-'}</td>
                          <td className="px-3 py-3 text-sm max-w-[150px] truncate" style={{ color: 'var(--text-muted)' }}>{extra.remarks || r.remarks || '-'}</td>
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
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Entry Modal */}
      {showForm && (
        <>
          <div className="modal-overlay" onClick={() => setShowForm(false)} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">New Stock Entry</h2>
                <button onClick={() => setShowForm(false)} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Entry Date *</label>
                    <input type="date" className="input-field text-sm" value={form.entry_date} onChange={e => setForm({...form, entry_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Batch Code</label>
                    <input className="input-field text-sm" value={form.batch_code} onChange={e => setForm({...form, batch_code: e.target.value})} placeholder="Enter batch code" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Name *</label>
                    <input className="input-field text-sm" value={form.item_name} onChange={e => setForm({...form, item_name: e.target.value})} placeholder="Enter item name" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Supplier</label>
                    <input className="input-field text-sm" value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})} placeholder="Enter supplier" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Donor</label>
                    <input className="input-field text-sm" value={form.donor} onChange={e => setForm({...form, donor: e.target.value})} placeholder="Enter donor" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Type</label>
                    <select className="input-field text-sm" value={form.item_type} onChange={e => setForm({...form, item_type: e.target.value})}>
                      <option value="Fodder">Fodder</option>
                      <option value="Product">Product</option>
                      <option value="Medicine">Medicine</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Supplier Type</label>
                    <select className="input-field text-sm" value={form.supplier_type} onChange={e => setForm({...form, supplier_type: e.target.value})}>
                      <option value="Vendor">Vendor</option>
                      <option value="Farmer">Farmer</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Category</label>
                    <select className="input-field text-sm" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      <option value="">Select category</option>
                      <option value="Cheese">Cheese</option>
                      <option value="Milk">Milk</option>
                      <option value="Yogurt">Yogurt</option>
                      <option value="Fodder">Fodder</option>
                      <option value="Equipment">Equipment</option>
                      <option value="Medicine">Medicine</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sub Category</label>
                    <select className="input-field text-sm" value={form.sub_category} onChange={e => setForm({...form, sub_category: e.target.value})}>
                      <option value="default">default</option>
                      <option value="milk">milk</option>
                      <option value="cheese">cheese</option>
                      <option value="yogurt">yogurt</option>
                      <option value="fodder">fodder</option>
                      <option value="medicine">medicine</option>
                      <option value="other">other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Code</label>
                    <input className="input-field text-sm" value={form.bill_code} onChange={e => setForm({...form, bill_code: e.target.value})} placeholder="Enter bill code" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Quantity *</label>
                    <input type="number" step="0.01" className="input-field text-sm" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Date</label>
                    <input type="date" className="input-field text-sm" value={form.bill_date} onChange={e => setForm({...form, bill_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Unit *</label>
                    <select className="input-field text-sm" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} required>
                      <option value="Kg">Kg</option>
                      <option value="L">L</option>
                      <option value="Pieces">Pieces</option>
                      <option value="Bags">Bags</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remarks</label>
                    <textarea className="input-field text-sm" rows={3} value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} placeholder="Enter remarks" />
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
                <h2 className="modal-title">Edit Stock Record</h2>
                <button onClick={() => { setShowEdit(false); setEditId(null); }} className="modal-close-btn"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Entry Date *</label>
                    <input type="date" className="input-field text-sm" value={editForm.entry_date} onChange={e => setEditForm({...editForm, entry_date: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Batch Code</label>
                    <input className="input-field text-sm" value={editForm.batch_code} onChange={e => setEditForm({...editForm, batch_code: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Name *</label>
                    <input className="input-field text-sm" value={editForm.item_name} onChange={e => setEditForm({...editForm, item_name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Supplier</label>
                    <input className="input-field text-sm" value={editForm.supplier} onChange={e => setEditForm({...editForm, supplier: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Item Type</label>
                    <select className="input-field text-sm" value={editForm.item_type} onChange={e => setEditForm({...editForm, item_type: e.target.value})}>
                      <option>Fodder</option><option>Product</option><option>Medicine</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Supplier Type</label>
                    <select className="input-field text-sm" value={editForm.supplier_type} onChange={e => setEditForm({...editForm, supplier_type: e.target.value})}>
                      <option>Vendor</option><option>Farmer</option><option>Distributor</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Category</label>
                    <select className="input-field text-sm" value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})}>
                      <option value="--">--</option><option>Cheese</option><option>Milk</option><option>Yogurt</option><option>Fodder</option><option>Equipment</option><option>Medicine</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Sub Category</label>
                    <select className="input-field text-sm" value={editForm.sub_category} onChange={e => setEditForm({...editForm, sub_category: e.target.value})}>
                      <option value="default">default</option>
                      <option value="milk">milk</option>
                      <option value="cheese">cheese</option>
                      <option value="yogurt">yogurt</option>
                      <option value="fodder">fodder</option>
                      <option value="medicine">medicine</option>
                      <option value="other">other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Code</label>
                    <input className="input-field text-sm" value={editForm.bill_code} onChange={e => setEditForm({...editForm, bill_code: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Quantity *</label>
                    <input type="number" step="0.01" className="input-field text-sm" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Bill Date</label>
                    <input type="date" className="input-field text-sm" value={editForm.bill_date} onChange={e => setEditForm({...editForm, bill_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Unit *</label>
                    <select className="input-field text-sm" value={editForm.unit} onChange={e => setEditForm({...editForm, unit: e.target.value})} required>
                      <option>Kg</option><option>L</option><option>Pieces</option><option>Bags</option>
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
