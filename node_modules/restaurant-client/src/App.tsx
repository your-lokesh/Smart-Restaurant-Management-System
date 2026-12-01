import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { TableManagementPage } from './pages/TableManagementPage';
import { MenuManagementPage } from './pages/MenuManagementPage';
import { KitchenKdsPage } from './pages/KitchenKdsPage';
import { WaiterDashboardPage } from './pages/WaiterDashboardPage';
import { BillingDashboardPage } from './pages/BillingDashboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { StaffManagementPage } from './pages/StaffManagementPage';
import { SettingsPage } from './pages/SettingsPage';
import { InventoryPage } from './pages/InventoryPage';
import { CustomerDigitalMenuPage } from './pages/CustomerDigitalMenuPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { AccessDeniedModal } from './components/common/AccessDeniedModal';
import { ToastNotification, ToastMessage } from './components/tables/ToastNotification';
import { NavigationKey } from './types/restaurant';
import { useBackendHealth } from './hooks/useBackendHealth';
import { canAccessModule } from './utils/permissions';
import { onOrderStatusUpdated } from './services/socket';
import { Flame } from 'lucide-react';

function getCustomerTableId(): string | null {
  const path = window.location.pathname;
  // Match /menu/:id or /order/:id
  const menuMatch = path.match(/^\/(?:menu|order)\/([^/]+)/);
  if (menuMatch) return decodeURIComponent(menuMatch[1]);

  // Match query parameter ?table=... or ?tableId=...
  const params = new URLSearchParams(window.location.search);
  const tableParam = params.get('table') || params.get('tableId');
  if (tableParam) return decodeURIComponent(tableParam);

  // Match hash #/menu/:id
  const hash = window.location.hash;
  const hashMatch = hash.match(/^#\/(?:menu|order)\/([^/]+)/);
  if (hashMatch) return decodeURIComponent(hashMatch[1]);

  return null;
}

function AppContent() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [currentKey, setCurrentKey] = useState<NavigationKey>('dashboard');
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState<boolean>(false);
  const [globalToasts, setGlobalToasts] = useState<ToastMessage[]>([]);

  // Automatically default Waiter to Waiter Station and Cashier to Billing on login
  useEffect(() => {
    if (user?.role === 'WAITER' && currentKey === 'dashboard') {
      setCurrentKey('live-orders');
    } else if (user?.role === 'CASHIER' && currentKey === 'dashboard') {
      setCurrentKey('billing');
    }
  }, [user?.role]);

  // Real-time broadcast listener for Waiter & Admin staff
  useEffect(() => {
    const unsub = onOrderStatusUpdated((evt) => {
      const id = Date.now().toString();
      const isReady = evt.status === 'READY';
      setGlobalToasts((prev) => [
        ...prev,
        {
          id,
          type: isReady ? 'success' : 'info',
          title: isReady ? `🔔 Order Ready! (#${evt.orderNumber})` : `Order #${evt.orderNumber} ${evt.status}`,
          message: `Table #${evt.tableNumber} (${evt.section}) updated by culinary brigade.`,
        },
      ]);
      setTimeout(() => {
        setGlobalToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5500);
    });

    return () => unsub();
  }, []);

  // Live polling of Express backend /api/health
  const healthState = useBackendHealth(8000);

  // Loading Splash Screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07080a] flex flex-col items-center justify-center text-white">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff6200] to-[#cc4e00] flex items-center justify-center text-white shadow-glow-orange animate-pulse mb-4">
          <Flame className="w-7 h-7 fill-white" />
        </div>
        <p className="font-mono text-xs text-neutral-400">Authenticating Terminal Session...</p>
      </div>
    );
  }

  // Not authenticated -> Show Login Page
  if (!isAuthenticated || !user) {
    return <LoginPage />;
  }

  // Check RBAC permission for requested view
  const hasAccess = canAccessModule(user.role, currentKey);

  return (
    <DashboardLayout
      currentKey={currentKey}
      onSelectKey={setCurrentKey}
      healthState={healthState}
      onOpenQuickOrder={() => setIsQuickOrderOpen(true)}
    >
      {!hasAccess ? (
        <AccessDeniedModal
          moduleKey={currentKey}
          onBackToDashboard={() => setCurrentKey('dashboard')}
        />
      ) : currentKey === 'dashboard' ? (
        <DashboardPage
          isQuickOrderOpen={isQuickOrderOpen}
          onCloseQuickOrder={() => setIsQuickOrderOpen(false)}
        />
      ) : currentKey === 'live-orders' ? (
        <WaiterDashboardPage />
      ) : currentKey === 'table-layout' ? (
        <TableManagementPage />
      ) : currentKey === 'menu-catalog' ? (
        <MenuManagementPage />
      ) : currentKey === 'kitchen-kds' ? (
        <KitchenKdsPage />
      ) : currentKey === 'billing' ? (
        <BillingDashboardPage />
      ) : currentKey === 'analytics' ? (
        <AnalyticsPage />
      ) : currentKey === 'staff-management' ? (
        <StaffManagementPage />
      ) : currentKey === 'settings' ? (
        <SettingsPage />
      ) : currentKey === 'inventory' ? (
        <InventoryPage />
      ) : (
        <ModulePlaceholderPage
          moduleKey={currentKey}
          onBackToDashboard={() => setCurrentKey('dashboard')}
        />
      )}

      {/* Real-time Order Notifications for Floor Staff */}
      <ToastNotification
        toasts={globalToasts}
        onDismiss={(id) => setGlobalToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </DashboardLayout>
  );
}

export function App() {
  const [customerTableId, setCustomerTableId] = useState<string | null>(getCustomerTableId);

  useEffect(() => {
    const handlePopState = () => {
      setCustomerTableId(getCustomerTableId());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Separate Customer Digital Menu Interface (no admin auth required)
  if (customerTableId) {
    return <CustomerDigitalMenuPage tableId={customerTableId} />;
  }

  // Admin & Personnel Dashboard
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
