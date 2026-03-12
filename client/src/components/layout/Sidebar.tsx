import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  SquaresFour,
  Package,
  Download,
  Upload,
  ArrowsLeftRight,
  Faders,
  ClockCounterClockwise,
  Buildings,
  User,
  CaretLeft,
  CaretRight
} from '@phosphor-icons/react';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: SquaresFour },
  { label: 'Products', path: '/products', icon: Package },
  { type: 'divider', label: 'OPERATIONS' },
  { label: 'Receipts', path: '/operations/receipts', icon: Download },
  { label: 'Deliveries', path: '/operations/deliveries', icon: Upload },
  { label: 'Transfers', path: '/operations/transfers', icon: ArrowsLeftRight },
  { label: 'Adjustments', path: '/operations/adjustments', icon: Faders },
  { label: 'Move History', path: '/history', icon: ClockCounterClockwise },
  { type: 'divider', label: 'SETTINGS' },
  { label: 'Warehouses', path: '/settings/warehouses', icon: Buildings },
  { label: 'Profile', path: '/settings/profile', icon: User },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(collapsed));
  }, [collapsed]);

  return (
    <aside
      className={clsx(
        "flex flex-col bg-surface border-r border-border transition-all duration-250 ease-out h-screen z-20 fixed md:relative",
        collapsed ? "w-[64px]" : "w-[220px]"
      )}
    >
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-center border-b border-border shrink-0 text-primary px-4">
        {collapsed ? (
          <span className="font-display font-bold text-lg text-blue">CI</span>
        ) : (
          <span className="font-display font-bold text-lg tracking-wide w-full truncate">CoreInventory</span>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-2 scrollbar-none">
        {NAV_ITEMS.map((item, i) => {
          if (item.type === 'divider') {
            return (
              <div
                key={i}
                className={clsx(
                  "mt-4 mb-2 text-xs font-semibold text-secondary px-3 uppercase tracking-wider",
                  collapsed && "text-center text-[10px] invisible h-0 mb-0 mt-2"
                )}
              >
                {!collapsed && item.label}
              </div>
            );
          }

          const Icon = item.icon as any;

          return (
            <NavLink
              key={item.path}
              to={item.path!}
              className={({ isActive }) =>
                clsx(
                  "group relative flex items-center h-10 px-3 rounded-md transition-colors",
                  isActive
                    ? "bg-elevated text-primary border-l-[3px] border-l-blue -ml-[3px] pl-[12px]" // Account for border width to keep icon aligned
                    : "text-secondary hover:bg-hover border-l-[3px] border-l-transparent hover:text-primary",
                  collapsed && "justify-center px-0 pl-[9px] -ml-[3px]"
                )
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && (
                <span className="ml-3 text-sm truncate font-medium">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-3 border-t border-border flex justify-end shrink-0">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded hover:bg-hover text-secondary hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-blue"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <CaretRight size={18} /> : <CaretLeft size={18} />}
        </button>
      </div>
    </aside>
  );
}
