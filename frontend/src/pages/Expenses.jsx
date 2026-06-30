import { useState, useEffect } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));

  useEffect(() => {
    Promise.all([
      fetch('/api/expenses?limit=100').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ])
      .then(([expenseData, catData]) => {
        setExpenses(expenseData.data || []);
        setCategories(catData || []);
        setLoading(false);
      })
      .catch(err => console.error("Error loading data:", err));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !amount || !categoryId || !date) return;

    const newExpense = {
      category_id: parseInt(categoryId),
      title,
      amount: parseFloat(amount),
      date
    };

    fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExpense)
    })
      .then(res => res.json())
      .then(() => {
        // Refresh the ledger table view
        return fetch('/api/expenses?limit=100').then(res => res.json());
      })
      .then(expenseData => {
        setExpenses(expenseData.data || []);
        setTitle('');
        setAmount('');
      })
      .catch(err => console.error("Error adding expense:", err));
  };

  const handleDelete = (id) => {
    fetch(`/api/expenses/${id}`, { method: 'DELETE' })
      .then(() => {
        setExpenses(expenses.filter(item => item.id !== id));
      })
      .catch(err => console.error("Error deleting item:", err));
  };

  if (loading) return <div style={{ padding: '40px', color: '#9ca3af' }}>Loading ledger...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px' }}>Transaction Ledger</h2>
        <p style={{ color: '#9ca3af', fontSize: '14px' }}>Log and manage your direct itemized expenses.</p>
      </div>

      {/* Add Expense Form Layout */}
      <div className="card" style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Log New Expense</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>Description</label>
            <input type="text" className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Target Run" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>Amount ($)</label>
            <input type="number" step="0.01" className="input" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>Category</label>
            <select className="input" value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>Date</label>
            <input type="date" className="input" value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <button type="submit" className="btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '40px' }}>
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      {/* Expenses Output Table */}
      <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
              <th style={{ padding: '16px' }}>Description</th>
              <th style={{ padding: '16px' }}>Category</th>
              <th style={{ padding: '16px' }}>Date</th>
              <th style={{ padding: '16px' }}>Amount</th>
              <th style={{ padding: '16px', textRight: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#9ca3af' }}>No expense records found.</td>
              </tr>
            ) : (
              expenses.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '16px', fontWeight: '500' }}>{item.title}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '20px', backgroundColor: 'rgba(255,255,255,0.03)', fontSize: '13px' }}>
                      <span>{item.category_icon}</span>
                      {item.category_name}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#9ca3af' }}>{item.date}</td>
                  <td style={{ padding: '16px', fontWeight: '600', color: '#ef4444' }}>-${item.amount.toFixed(2)}</td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}