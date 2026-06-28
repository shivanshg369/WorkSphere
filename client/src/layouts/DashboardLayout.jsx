import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        marginLeft: window.innerWidth >= 1024 ? '260px' : '0',
        transition: 'margin-left 0.3s ease',
      }}>
        <Topbar onMenuToggle={() => setSidebarOpen(true)} />

        <main style={{
          flex: 1,
          padding: '24px',
          backgroundColor: 'var(--color-gray-50)',
          minHeight: 'calc(100vh - 64px)',
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
