import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalSpent: 0,
    prevSpent: 0,
    categoryBreakdown: [],
    dailyTrend: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/summary')
      .then(res => res.json())
      .then(data => {
        setSummary(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching summary data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '40px', color: '#9ca3af' }}>Loading dashboard data...</div>;
  }

  // Calculate percentage change month-over-month
  const diff = summary.totalSpent - summary.prevSpent;
  const isUp = diff > 0;
  const percentChange = summary.prevSpent > 0 ? Math.abs((diff / summary.prevSpent) * 100).toFixed(1) : 0;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px' }}>Overview Dashboard</h2>
        <p style={{ color: '#9ca3af', fontSize: '14px' }}>Track your monthly cash outflows and spending anomalies.</p>
      </div>

      {/* Financial Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        
        {/* Total Spent Card */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '8px' }}>Total Spent This Month</p>
            <h3 style={{ fontSize: '32px', fontWeight: 'bold' }}>${summary.totalSpent.toFixed(2)}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '14px', color: isUp ? '#ef4444' : '#10b981' }}>
              {isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              <span>{percentChange}% {isUp ? 'more' : 'less'} than last month</span>
            </div>
          </div>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px', color: '#3b82f6' }}>
            <DollarSign size={28} />
          </div>
        </div>

        {/* Previous Month Card */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '8px' }}>Previous Month Spend</p>
            <h3 style={{ fontSize: '32px', fontWeight: 'bold', color: '#9ca3af' }}>${summary.prevSpent.toFixed(2)}</h3>
            <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '12px' }}>Historical baseline total</p>
          </div>
          <div style={{ background: 'rgba(156, 163, 175, 0.1)', padding: '16px', borderRadius: '12px', color: '#9ca3af' }}>
            <TrendingUp size={28} />
          </div>
        </div>

      </div>

      {/* Live Breakdown Summary Status */}
      <div className="card">
        <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Category Breakdown Preview</h4>
        {summary.categoryBreakdown.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>No transactions recorded for this billing cycle.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {summary.categoryBreakdown.map((cat, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: cat.color || '#3b82f6' }}></span>
                  {cat.name}
                </span>
                <span style={{ fontWeight: '600' }}>${cat.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}