import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Budgets from './pages/Budgets';
import Analytics from './pages/Analytics';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'expenses':  return <Expenses />;
      case 'budgets':   return <Budgets />;
      case 'analytics': return <Analytics />;
      default:          return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0f19' }}>
      {/* Structural Sidebar Panel Component */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Content wrapper panel offsets the fixed sidebar element width */}
      <div style={{ marginLeft: '260px', width: 'calc(100% - 260px)', minHeight: '100vh' }}>
        {renderPage()}
      </div>
    </div>
  );
}
