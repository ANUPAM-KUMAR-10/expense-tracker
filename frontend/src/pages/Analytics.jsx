import { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function Analytics() {
  const [data, setData] = useState({
    totalSpent: 0,
    prevSpent: 0,
    categoryBreakdown: [],
    dailyTrend: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/summary')
      .then(res => res.json())
      .then(summaryData => {
        setData(summaryData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading analytics data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '40px', color: '#9ca3af' }}>Loading visualization charts...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px' }}>Data & Spending Analytics</h2>
        <p style={{ color: '#9ca3af', fontSize: '14px' }}>Visualizing cash flow timelines and category distributions.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '32px' }}>
        
        {/* Daily Outflow Trend Area Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px' }}>Daily Spending Volatility (Current Month)</h3>
          {data.dailyTrend.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>No metrics recorded for this timeline matrix.</p>
          ) : (
            <div style={{ width: '100%', height: '100%', flexGrow: 1 }}>
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={data.dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="#9ca3af" tickLine={false} fontSize={12} />
                  <YAxis stroke="#9ca3af" tickLine={false} fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#151d30', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                  <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorSpent)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category Weight Breakdown Pie Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px' }}>Expense Volume Distribution Matrix</h3>
          {data.categoryBreakdown.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>No categories mapped to data points.</p>
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={data.categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {data.categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#151d30', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Legend map list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '20px' }}>
                {data.categoryBreakdown.map((entry, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: entry.color }}></span>
                    <span style={{ color: '#9ca3af' }}>{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}