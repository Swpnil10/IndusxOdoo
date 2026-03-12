import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/auth/LoginPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ProductsListPage from './pages/products/ProductsListPage';
import ProductDetailPage from './pages/products/ProductDetailPage';
import EditProductPage from './pages/products/EditProductPage';
import ReceiptsListPage from './pages/operations/ReceiptsListPage';
import NewReceiptPage from './pages/operations/NewReceiptPage';
import ReceiptDetailPage from './pages/operations/ReceiptDetailPage';
import DeliveriesListPage from './pages/operations/DeliveriesListPage';
import NewDeliveryPage from './pages/operations/NewDeliveryPage';
import DeliveryDetailPage from './pages/operations/DeliveryDetailPage';
import TransfersListPage from './pages/operations/TransfersListPage';
import NewTransferPage from './pages/operations/NewTransferPage';
import TransferDetailPage from './pages/operations/TransferDetailPage';
import AdjustmentsPage from './pages/operations/AdjustmentsPage';
import NewAdjustmentPage from './pages/operations/NewAdjustmentPage';
import AdjustmentDetailPage from './pages/operations/AdjustmentDetailPage';
import MoveHistoryPage from './pages/history/MoveHistoryPage';
import WarehousesPage from './pages/settings/WarehousesPage';
import ProfilePage from './pages/settings/ProfilePage';
import { useAuthStore } from './store/authStore';

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        
        <Route element={<AuthGuard><AppShell /></AuthGuard>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          
          <Route path="/products" element={<ProductsListPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/products/:id/edit" element={<EditProductPage />} />
          
          <Route path="/operations/receipts" element={<ReceiptsListPage />} />
          <Route path="/operations/receipts/new" element={<NewReceiptPage />} />
          <Route path="/operations/receipts/:id" element={<ReceiptDetailPage />} />
          
          <Route path="/operations/deliveries" element={<DeliveriesListPage />} />
          <Route path="/operations/deliveries/new" element={<NewDeliveryPage />} />
          <Route path="/operations/deliveries/:id" element={<DeliveryDetailPage />} />
          
          <Route path="/operations/transfers" element={<TransfersListPage />} />
          <Route path="/operations/transfers/new" element={<NewTransferPage />} />
          <Route path="/operations/transfers/:id" element={<TransferDetailPage />} />
          <Route path="/operations/adjustments" element={<AdjustmentsPage />} />
          <Route path="/operations/adjustments/new" element={<NewAdjustmentPage />} />
          <Route path="/operations/adjustments/:id" element={<AdjustmentDetailPage />} />
          
          <Route path="/history" element={<MoveHistoryPage />} />
          
          <Route path="/settings/warehouses" element={<WarehousesPage />} />
          <Route path="/settings/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
