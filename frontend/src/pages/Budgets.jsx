import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form inputs temporary state maps
  const [inputAmounts, setInputAmounts] = useState({});

  const fetchBudgets = () => {
    fetch('/api/budgets')
      .then(res => res.json())
      .then(data => {
        setBudgets(data || []);
        
        // Pre-populate input fields with existing limits
        const amounts = {};
        data.forEach(b => {
          if (b.limit_amount) amounts[b.category_id] = b.limit_amount;
        });
        setInputAmounts(amounts);
        setLoading(false);
      })
      .catch(err => console.error("Error fetching budgets:", err));
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSaveBudget = (categoryId) => {
    const amount = parseFloat(inputAmounts[categoryId]);
    if (isNaN(amount) || amount < 0) return;

    fetch('/api/budgets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: categoryId, amount })
    })
      .then(res => res.json())
      .then(() => fetchBudgets()) // Refresh numbers
      .catch(err => console.error("Error setting budget:", err));
  };

  if (loading) return <div style={{ padding: '40px', color: '#9ca3af' }}>Loading budget configuration...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px' }}>Category Budgets</h2>
        <p style={{ color: '#9ca3af', fontSize: '14px' }}>Establish monthly financial caps and monitor your percentage thresholds.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {budgets.map((b) => {
          const limit = b.limit_amount || 0;
          const spend = b.current_spend || 0;
          
          // Math metrics for bars
          const percent = limit > 0 ? Math.min((spend / limit) * 100, 100) : 0;
          const overBudget = spend > limit && limit > 0;

          return (
            <div key={b.category_id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: '600' }}>
                    <span>{b.icon}</span> {b.name}
                  </span>
                  <span style={{ fontSize: '14px', color: overBudget ? '#ef4444' : '#9ca3af' }}>
                    ${spend.toFixed(0)} / {limit > 0 ? `$${limit.toFixed(0)}` : 'No Limit'}
                  </span>
                </div>

                {/* Visual Progress Bar UI */}
                {limit > 0 && (
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#1f2a45', borderRadius: '4px', overflow: 'hidden', marginBottom: '20px' }}>
                    <div style={{ 
                      width: `${percent}%`, 
                      height: '100%', 
                      backgroundColor: overBudget ? '#ef4444' : (b.color || '#3b82f6'),
                      transition: 'width 0.4s ease'
                    }}></div>
                  </div>
                )}
              </div>

              {/* Set Limit Inline Form Controller */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                <input 
                  type="number" 
                  className="input" 
                  placeholder="Set Limit ($)" 
                  value={inputAmounts[b.category_id] || ''} 
                  onChange={(e) => setInputAmounts({ ...inputAmounts, [b.category_id]: e.target.value })}
                  style={{ height: '36px', fontSize: '14px' }}
                />
                <button 
                  onClick={() => handleSaveBudget(b.category_id)}
                  className="btn" 
                  style={{ height: '36px', padding: '0 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}
                >
                  <Save size={16} /> Save
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}