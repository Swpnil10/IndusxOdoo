import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Package, 
  Database, 
  ClockCounterClockwise, 
  MapPin, 
  Buildings,
  Barbell,
  Tag
} from '@phosphor-icons/react';
import clsx from 'clsx';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useNotificationStore } from '../../store/notificationStore';
import { useInventoryStore } from '../../store/inventoryStore';

type Tab = 'info' | 'stock' | 'history';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addNotification = useNotificationStore(state => state.addNotification);
  const products = useInventoryStore(state => state.products);
  const [activeTab, setActiveTab] = useState<Tab>('info');

  const data = useMemo(() => {
    return products.find(p => p.id === id) || products[0];
  }, [id, products]);

  // Mocked secondary data for demo
  const stockByLocation = [
    { warehouse: 'Main Hub', location: 'Rack A-1', qty: Math.floor(data.onHand * 0.6) },
    { warehouse: 'Main Hub', location: 'Rack A-2', qty: Math.floor(data.onHand * 0.3) },
    { warehouse: 'West Wing', location: 'Rack B-1', qty: data.onHand - Math.floor(data.onHand * 0.9) },
  ];

  const history = [
    { date: '2025-03-14', reference: 'REC/2025/0047', type: 'Receipt', change: '+50', user: 'Rahul M.' },
    { date: '2025-03-13', reference: 'DEL/2025/0114', type: 'Delivery', change: '-20', user: 'Priya K.' },
  ];

  const tabs = [
    { id: 'info', label: 'Product Info', icon: Package },
    { id: 'stock', label: 'Stock Locations', icon: Database },
    { id: 'history', label: 'Movement History', icon: ClockCounterClockwise },
  ];

  const handleDelete = () => {
    // Ideally add a confirmation dialogue, but for now just delete
    const { deleteProduct } = useInventoryStore.getState();
    deleteProduct(data.id);
    addNotification({ type: 'info', title: 'Product Deleted', message: `${data.name} has been removed.` });
    navigate('/products');
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto h-full pb-10">
      
      {/* Header */}
      <div className="bg-surface border border-border rounded-lg shadow-sm p-4 sticky top-0 md:top-6 z-30 isolate">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/products')}
              className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-display font-bold text-primary tracking-tight">
                {data.name}
              </h1>
              <span className="text-xs font-data text-secondary">{data.sku}</span>
            </div>
            <Badge status="ready" size="sm" label={data.category} />
          </div>
          <div className="flex gap-2">
            <Button 
              variant="danger" 
              size="sm"
              onClick={handleDelete}
            >
              Delete
            </Button>
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => {
                navigate(`/products/${data.id}/edit`);
              }}
            >
              Edit Product
            </Button>
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => {
                addNotification({ type: 'info', title: 'Inventory Adjustment', message: 'Navigating to stock adjustment form...' });
                navigate('/operations/adjustments/new');
              }}
            >
              Adjust Stock
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Mini-KPIs */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="bg-surface border border-border rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-3">Total Inventory</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-data font-bold text-blue">{data.onHand}</span>
              <span className="text-sm font-medium text-secondary">{data.uom}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-secondary">Safety Stock</span>
                <span className="font-data text-primary">50 {data.uom}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-secondary">Expected In</span>
                <span className="font-data text-green">+120</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Tabs Content */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* Tab Navigation */}
          <div className="flex items-center gap-1 border-b border-border">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={clsx(
                  "flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all relative",
                  activeTab === tab.id 
                    ? "text-blue" 
                    : "text-secondary hover:text-primary"
                )}
              >
                <tab.icon size={18} weight={activeTab === tab.id ? 'fill' : 'regular'} />
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue animate-in slide-in-from-left-full duration-300" />
                )}
              </button>
            ))}
          </div>

          <div className="bg-surface border border-border rounded-lg shadow-sm min-h-[400px]">
            {activeTab === 'info' && (
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary flex items-center gap-2 mb-2">
                      <Tag size={14} /> Description
                    </h3>
                    <p className="text-primary text-sm leading-relaxed">{data.description || 'No description available for this product.'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Weight</h3>
                      <div className="flex items-center gap-2 text-primary font-medium">
                        <Barbell size={16} className="text-secondary" />
                        {data.weight || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Dimensions</h3>
                      <div className="text-primary font-medium">{data.dimensions || 'N/A'}</div>
                    </div>
                  </div>
                </div>
                <div className="bg-base border border-border rounded-lg p-6 flex items-center justify-center">
                  <Package size={120} weight="thin" className="text-muted opacity-20" />
                </div>
              </div>
            )}

            {activeTab === 'stock' && (
              <div className="p-0 animate-in fade-in duration-300">
                <table className="w-full text-left">
                  <thead className="bg-elevated border-b border-border">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Warehouse</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Location</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {stockByLocation.map((loc, i) => (
                      <tr key={i} className="hover:bg-hover">
                        <td className="px-6 py-4 text-sm text-primary flex items-center gap-2">
                          <Buildings size={16} className="text-secondary" />
                          {loc.warehouse}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="font-data bg-base border border-border px-2 py-1 rounded text-secondary flex items-center gap-2 w-fit">
                            <MapPin size={14} />
                            {loc.location}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-data font-bold text-blue">
                          {loc.qty} {data.uom}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="p-0 animate-in fade-in duration-300">
                <table className="w-full text-left">
                  <thead className="bg-elevated border-b border-border">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Reference</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider">Change</th>
                      <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase tracking-wider text-right">User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {history.map((item, i) => (
                      <tr key={i} className="hover:bg-hover">
                        <td className="px-6 py-4 text-xs font-data text-secondary">{item.date}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue">{item.reference}</td>
                        <td className="px-6 py-4 text-sm text-primary">{item.type}</td>
                        <td className={clsx(
                          "px-6 py-4 text-sm font-data font-bold",
                          item.change.startsWith('+') ? "text-green" : 
                          item.change.startsWith('-') ? "text-red" : "text-secondary"
                        )}>
                          {item.change}
                        </td>
                        <td className="px-6 py-4 text-right text-xs text-muted font-medium">{item.user}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
