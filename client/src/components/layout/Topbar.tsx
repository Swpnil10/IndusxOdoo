import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MagnifyingGlass, 
  Bell, 
  CaretDown, 
  UserCircle, 
  Sun, 
  Moon, 
  SignOut, 
  UserPlus, 
  CheckCircle,
  Package,
  Download,
  Warning
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { useWarehouseStore } from '../../store/warehouseStore';
import { useAuthStore } from '../../store/authStore';

// Mock searchable data
const SEARCH_DB = [
  { type: 'product', id: '1', name: 'Steel Rod 10mm', sku: 'STL-R-10MM', path: '/products/1' },
  { type: 'product', id: '2', name: 'Copper Wire 2.5mm', sku: 'CUP-W-2.5', path: '/products/2' },
  { type: 'product', id: '3', name: 'Zinc Plates', sku: 'ZNC-PLT-01', path: '/products/3' },
  { type: 'receipt', id: 'REC-001', name: 'REC/2025/0047', vendor: 'ABC Suppliers', path: '/operations/receipts/REC-001' },
  { type: 'receipt', id: 'REC-002', name: 'REC/2025/0046', vendor: 'XYZ Corp', path: '/operations/receipts/REC-002' }
];

const MOCK_NOTIFS = [
  { id: '1', text: 'Low stock: Zinc Plates (1.6 days left)', time: '2m ago', type: 'error', path: '/products/3' },
  { id: '2', text: 'REC/2025/0047 marked as Ready', time: '1h ago', type: 'info', path: '/operations/receipts/REC-001' }
];

export default function Topbar() {
  const navigate = useNavigate();
  const { selectedWarehouse, availableWarehouses, setWarehouse } = useWarehouseStore();
  const { user, logout } = useAuthStore();

  const [theme, setTheme] = useState<'dark' | 'light'>(
    (localStorage.getItem('theme') as 'dark' | 'light') || 'dark'
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [warehouseOpen, setWarehouseOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const warehouseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (warehouseRef.current && !warehouseRef.current.contains(target)) setWarehouseOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const searchResults = searchQuery.trim().length > 0
    ? SEARCH_DB.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item as any).sku?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSearchSelect = (path: string) => {
    navigate(path);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleNotifClick = (path: string) => {
    navigate(path);
    setNotifOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-6 shrink-0 z-50 sticky top-0 w-full transition-colors duration-200">
      {/* Left side: Warehouse Selector */}
      <div className="flex items-center gap-4 relative" ref={warehouseRef}>
        <button
          onClick={() => setWarehouseOpen(!warehouseOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-hover border border-transparent transition-colors text-sm font-medium text-primary"
        >
          <span>{selectedWarehouse.name}</span>
          <CaretDown size={14} className={clsx("text-secondary transition-transform", warehouseOpen && "rotate-180")} />
        </button>

        <AnimatePresence>
          {warehouseOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute left-0 top-full mt-1 w-56 bg-surface border border-border rounded-lg shadow-xl py-1 z-50 overflow-hidden"
            >
              <div className="px-3 py-2 border-b border-border text-[10px] uppercase font-bold text-secondary tracking-widest bg-elevated/20">Select Warehouse</div>
              {availableWarehouses.map(wh => (
                <button
                  key={wh.id}
                  onClick={() => {
                    setWarehouse(wh);
                    setWarehouseOpen(false);
                  }}
                  className={clsx(
                    "w-full text-left px-3 py-2 text-xs transition-colors truncate flex items-center justify-between",
                    selectedWarehouse.id === wh.id ? "bg-blue-muted text-blue font-semibold" : "text-primary hover:bg-hover"
                  )}
                >
                  {wh.name}
                  {selectedWarehouse.id === wh.id && <CheckCircle weight="fill" size={14} />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-3">
        {/* Search Bar Overlay Trigger */}
        <div className="relative">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-md bg-elevated border border-border text-secondary hover:text-primary transition-colors text-sm w-32 md:w-64"
          >
            <MagnifyingGlass size={16} />
            <span className="flex-1 text-left hidden sm:inline">Search (⌘K)</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-xs font-display bg-surface border border-border rounded text-muted ml-auto">
              ⌘K
            </kbd>
          </button>

          <AnimatePresence>
            {searchOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[9998] bg-slate-950/80 backdrop-blur-md"
                  onClick={() => setSearchOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.98 }}
                  className="fixed left-1/2 top-24 -translate-x-1/2 z-[9999] bg-surface border border-border w-full max-w-2xl rounded-xl shadow-[0_32px_128px_-12px_rgba(0,0,0,0.8)] overflow-hidden"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center gap-3 p-4 border-b border-border">
                    <MagnifyingGlass size={22} className="text-secondary" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Locate products or receipts (e.g. 'Steel' or 'REC')..."
                      className="bg-transparent border-none outline-none flex-1 text-primary text-xl font-body"
                    />
                  </div>

                  <div className="max-h-[60vh] overflow-y-auto p-2">
                    {searchResults.length > 0 ? (
                      <div className="space-y-1">
                        <div className="px-3 py-2 text-[10px] font-bold text-secondary uppercase tracking-[0.2em]">Inventory Items</div>
                        {searchResults.map(item => (
                          <button
                            key={item.id}
                            onClick={() => handleSearchSelect(item.path)}
                            className="w-full text-left p-3 hover:bg-hover rounded-lg transition-all flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-md bg-elevated border border-border flex items-center justify-center text-secondary group-hover:text-blue group-hover:border-blue transition-colors">
                                {item.type === 'product' ? <Package size={20} /> : <Download size={20} />}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-semibold text-primary">{item.name}</span>
                                <span className="text-[11px] text-secondary font-data">{(item as any).sku || (item as any).vendor}</span>
                              </div>
                            </div>
                            <CaretDown size={16} className="text-muted -rotate-90 group-hover:text-blue transition-colors" />
                          </button>
                        ))}
                      </div>
                    ) : searchQuery.length > 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-secondary text-sm">No results found for "{searchQuery}"</p>
                      </div>
                    ) : (
                      <div className="p-4 space-y-4">
                        <div className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] px-1">Quick Links</div>
                        <div className="grid grid-cols-2 gap-2">
                          {SEARCH_DB.slice(0, 4).map(item => (
                            <button
                              key={item.id}
                              onClick={() => handleSearchSelect(item.path)}
                              className="p-3 text-left border border-border hover:border-blue/30 hover:bg-blue-muted/5 transition-all rounded-lg flex flex-col gap-1 group"
                            >
                              <span className="text-xs font-semibold text-primary group-hover:text-blue">{item.name}</span>
                              <span className="text-[10px] text-secondary leading-none uppercase">{item.type}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-hover text-secondary hover:text-primary transition-colors border border-transparent"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-full hover:bg-hover text-secondary hover:text-primary transition relative"
          >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red ring-2 ring-surface"></span>
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 top-full mt-2 w-80 bg-surface border border-border rounded-lg shadow-xl overflow-hidden z-[100]"
              >
                <div className="p-3 border-b border-border font-body font-semibold text-primary flex justify-between items-center bg-elevated/50">
                  <span>Notifications</span>
                  <span className="text-[10px] text-blue hover:underline cursor-pointer">Mark all as read</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-border">
                  {MOCK_NOTIFS.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => handleNotifClick(n.path)}
                      className="w-full text-left p-4 hover:bg-hover cursor-pointer transition-colors group flex gap-3"
                    >
                      <div className={clsx(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        n.type === 'error' ? "bg-red/10 text-red" : "bg-blue/10 text-blue"
                      )}>
                        {n.type === 'error' ? <Warning size={16} /> : <CheckCircle size={16} />}
                      </div>
                      <div className="flex flex-col gap-1">
                        <p className="text-xs text-primary group-hover:text-blue leading-normal">{n.text}</p>
                        <span className="text-[10px] text-secondary font-data">{n.time}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {/* Profile Dropdown */}
        <div className="pl-2 border-l border-border ml-1 flex items-center relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-hover transition"
          >
            <div className="w-7 h-7 rounded-full bg-blue-muted flex items-center justify-center text-[10px] font-display font-bold text-blue border border-blue/20">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <CaretDown size={12} className={clsx("text-secondary transition-transform", profileOpen && "rotate-180")} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 top-full mt-2 w-52 bg-surface border border-border rounded-lg shadow-xl py-1 z-[100] overflow-hidden"
              >
                <div className="px-3 py-3 border-b border-border bg-elevated/50 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue flex items-center justify-center text-sm font-display font-bold text-white shadow-inner">
                    {user?.name?.charAt(0) || 'G'}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <p className="text-xs font-bold text-primary truncate" title={user?.name}>
                      {user?.name || 'Guest User'}
                    </p>
                    <p className="text-[10px] text-secondary uppercase tracking-tighter">
                      {user?.role === 'admin' ? 'Administrator' : 'Inventory Staff'}
                    </p>
                  </div>
                </div>

                <div className="p-1">
                  <button
                    onClick={() => { navigate('/settings/profile'); setProfileOpen(false); }}
                    className="w-full text-left px-3 py-2 text-xs text-primary hover:bg-hover rounded-md transition-colors flex items-center gap-2"
                  >
                    <UserCircle size={16} className="text-secondary" />
                    Account Settings
                  </button>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-primary hover:bg-hover rounded-md transition-colors">
                    <UserPlus size={16} className="text-secondary" />
                    Add Account
                  </button>

                  <div className="h-px bg-border my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red hover:bg-red-bg transition-colors rounded-md font-medium"
                  >
                    <SignOut size={16} />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
