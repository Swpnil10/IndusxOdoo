import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { Package, Plus, MagnifyingGlass, Funnel, DownloadSimple } from '@phosphor-icons/react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { exportToCSV } from '../../shared/utils/csvExport';
import DataTable from '../../components/tables/DataTable';
import ColumnHeader from '../../components/tables/ColumnHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ProductForm from '../../components/forms/ProductForm';
import { useInventoryStore, Product } from '../../store/inventoryStore';

export default function ProductsListPage() {
  const navigate = useNavigate();
  const { products, addProduct } = useInventoryStore();
  const [search, setSearch] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => <ColumnHeader column={column} title="Product" />,
        cell: (info) => (
          <div className="flex flex-col">
            <span className="font-medium text-primary text-[13px]">{info.getValue() as string}</span>
            <span className="font-data text-xs text-secondary mt-0.5">{info.row.original.sku}</span>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: ({ column }) => <ColumnHeader column={column} title="Category" />,
        cell: (info) => info.getValue() as string,
      },
      {
        accessorKey: 'onHand',
        header: ({ column }) => <ColumnHeader column={column} title="On Hand" />,
        cell: (info) => (
          <div className="flex items-baseline gap-1">
            <span className="font-data font-bold text-sm text-primary">
              {(info.getValue() as number).toLocaleString()}
            </span>
            <span className="text-[10px] text-secondary uppercase tracking-wider">{info.row.original.uom}</span>
          </div>
        ),
      },
      {
        id: 'trend',
        header: '7D Trend',
        cell: () => {
          // Placeholder trend for demo
          const trend = [
            { v: 400 }, { v: 410 }, { v: 390 }, { v: 405 }, { v: 420 }, { v: 415 }, { v: 420 }
          ];
          return (
            <div className="h-8 w-24">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <Line 
                    type="monotone" 
                    dataKey="v" 
                    stroke="var(--green)" 
                    strokeWidth={2} 
                    dot={false} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          );
        },
      },
    ],
    []
  );

  const filteredData = useMemo(() => {
    return products.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase()) || 
      item.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, products]);

  return (
    <div className="flex flex-col gap-6 h-full max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out fill-mode-both">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <Package size={28} className="text-blue" />
            Products
          </h1>
          <p className="text-sm text-secondary mt-1 max-w-md">Global inventory of SKUs, raw materials, and finished goods.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search by name or SKU..."
            leftIcon={<MagnifyingGlass size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <div className="flex items-center gap-2">
            <Button variant="secondary" leftIcon={<Funnel size={18} />}>
              Filters
            </Button>
            <Button
              variant="secondary"
              leftIcon={<DownloadSimple size={18} />}
              onClick={() => exportToCSV(filteredData, 'inventory_export')}
            >
              Export
            </Button>
            <Button
              leftIcon={<Plus size={18} weight="bold" />}
              onClick={() => setShowNewModal(true)}
            >
              New Product
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[500px]">
        <DataTable
          data={filteredData}
          columns={columns}
          onRowClick={(row) => navigate(`/products/${row.id}`)}
          selectable={true}
        />
      </div>

      <Modal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Add New Product"
      >
        <ProductForm 
          onSubmit={(data) => {
            addProduct(data);
            setShowNewModal(false);
          }}
          onCancel={() => setShowNewModal(false)}
        />
      </Modal>
    </div>
  );
}
