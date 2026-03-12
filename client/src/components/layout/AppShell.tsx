import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import NotificationManager from '../shared/NotificationManager';

export default function AppShell() {
  return (
    <div className="flex h-screen w-full bg-base overflow-hidden">
      {/* Sidebar - fixed left */}
      <Sidebar />
      
      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Topbar - fixed top */}
        <Topbar />
        
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-none">
          <Outlet />
        </main>
      </div>
      
      <NotificationManager />
    </div>
  );
}
