import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Plus } from 'lucide-react';
import { animalsAPI } from '../services/api';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];

const initForm = {
  animal_id: '',
  calved_date: today(),
  age_at_calving: '',
  remarks: '',
};

export default function Calved() {
  const [animals, setAnimals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initForm);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await animalsAPI.list({ limit: 200 });
        setAnimals(res.data?.animals || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const selected = animals.find(a => String(a.id) === String(form.animal_id));
    const newRec = {
      id: Date.now(),
      animal_id: form.animal_id,
      animal_name: selected?.name || '',
      calved_date: form.calved_date,
      age_at_calving: form.age_at_calving,
      remarks: form.remarks,
    };
    setRecords(prev => [newRec, ...prev]);
    setShowModal(false);
    setForm(initForm);
    toast.success('Calving record added');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calved</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Review animals that have recently calved and update records.</p>
        </div>
        <div>
          <button onClick={() => setShowModal(true)} className="btn-primary inline-flex items-center gap-2">
            <Plus size={16} /> New
          </button>
        </div>
      </div>

      <div className="card p-6">
        <p className="text-gray-600 dark:text-gray-300">This area is reserved for calving history and post-calving care details.</p>
        {records.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {records.map(r => (
              <div key={r.id} className="rounded-lg border p-3 bg-white dark:bg-slate-900">
                <div className="text-sm text-gray-500">{r.calved_date}</div>
                <div className="font-semibold">{r.animal_name} {r.animal_id ? `(#${r.animal_id})` : ''}</div>
                <div className="text-sm text-gray-600">Age at calving: {r.age_at_calving || '-'}</div>
                <div className="text-sm text-gray-500">{r.remarks}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <>
          <div className="modal-overlay" onClick={() => setShowModal(false)} />
          <div className="modal-container">
            <div className="modal-content max-w-2xl">
              <div className="modal-header">
                <h2 className="modal-title">Calved Log</h2>
                <button onClick={() => setShowModal(false)} className="modal-close-btn"><X size={28} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>* Animal Tag:</label>
                    <select className="input-field text-sm" value={form.animal_id} onChange={e => setForm({ ...form, animal_id: e.target.value })} required>
                      <option value="">-- Select Tag --</option>
                      {animals.map(a => (
                        <option key={a.id} value={a.id}>{a.tag_number || a.id}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>* Calved Date:</label>
                    <input type="date" className="input-field text-sm" value={form.calved_date} onChange={e => setForm({ ...form, calved_date: e.target.value })} required />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>* Age at Calving:</label>
                    <input type="text" className="input-field text-sm" value={form.age_at_calving} onChange={e => setForm({ ...form, age_at_calving: e.target.value })} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Remarks:</label>
                    <input type="text" className="input-field text-sm" value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary inline-flex items-center gap-2"><Save size={16} /> Save</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
