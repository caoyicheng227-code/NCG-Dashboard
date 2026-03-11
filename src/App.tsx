
import { LeadsProvider } from './context/LeadsContext';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import LeadList from './components/LeadList/LeadList';
import FunctionTabs from './components/LeadList/FunctionTabs';
import DrawerPanel from './components/LeadDetail/DrawerPanel';

export default function App() {
  return (
    <LeadsProvider>
      <div className="app-container" style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
      }}>
        <Sidebar />
        <div className="app-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Header />
          <FunctionTabs />
          <LeadList />
        </div>
        <DrawerPanel />
      </div>
    </LeadsProvider>
  );
}
