import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';
import MarketingPage from './pages/MarketingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Animals from './pages/Animals';
import RegisterAnimal from './pages/RegisterAnimal';
import DailyFood from './pages/DailyFood';
import DailyMilk from './pages/DailyMilk';
import Heat from './pages/Heat';
import Catalogue from './pages/Catalogue';
import Milk from './pages/Milk';
import Vaccinations from './pages/Vaccinations';
import Breeding from './pages/Breeding';
import Health from './pages/Health';
import Pregnancy from './pages/Pregnancy';
import Calved from './pages/Calved';
import Sales from './pages/Sales';
import Settings from './pages/Settings';
import Items from './pages/Items';
import Livestocks from './pages/Livestocks';
import Products from './pages/Products';
import Fodder from './pages/Fodder';
import Buyers from './pages/Buyers';
import Vendors from './pages/Vendors';
import Doctors from './pages/Doctors';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Employees from './pages/Employees';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>;
  return user ? children : <Navigate to="/muktifarm/admin/login" />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MarketingPage />} />
      <Route path="/muktifarm" element={<MarketingPage />} />
      <Route path="/login" element={<Navigate to="/muktifarm/admin/login" replace />} />
      <Route path="/admin" element={<Navigate to="/muktifarm/admin" replace />} />
      <Route path="/muktifarm/admin/login" element={<Login />} />
      <Route path="/muktifarm/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="animals" element={<Animals />} />
        <Route path="animals/register" element={<RegisterAnimal />} />
        <Route path="animals/daily-food" element={<DailyFood />} />
        <Route path="animals/daily-milk" element={<DailyMilk />} />
        <Route path="animals/heat" element={<Heat />} />
        <Route path="animals/catalogue" element={<Catalogue />} />
        <Route path="milk/*" element={<Milk />} />
        <Route path="health" element={<Health />} />
        <Route path="health/log" element={<Health />} />
        <Route path="health/pregnancy" element={<Pregnancy />} />
        <Route path="health/calved" element={<Calved />} />
        <Route path="vaccinations" element={<Vaccinations />} />
        <Route path="vaccinations/buy" element={<Vaccinations />} />
        <Route path="sales" element={<Sales />} />
        <Route path="sales/new" element={<Sales />} />
        <Route path="settings" element={<Settings />} />
        <Route path="settings/items" element={<Items />} />
        <Route path="settings/livestocks" element={<Livestocks />} />
        <Route path="settings/products" element={<Products />} />
        <Route path="settings/fodder" element={<Fodder />} />
        <Route path="settings/buyers" element={<Buyers />} />
        <Route path="settings/vendors" element={<Vendors />} />
        <Route path="settings/doctors" element={<Doctors />} />
        <Route path="breeding" element={<Breeding />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="reports" element={<Reports />} />
        <Route path="employees" element={<Employees />} />
      </Route>
    </Routes>
  );
}
