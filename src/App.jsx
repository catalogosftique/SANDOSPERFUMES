import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './app/providers/AuthProvider';
import ProtectedRoute from './app/ProtectedRoute';

import LoginPage from './features/admin/auth/LoginPage';
import AdminLayout from './features/admin/AdminLayout';
import BrandingSettings from './features/admin/branding/BrandingSettings';
import MarketingSettings from './features/admin/marketing/MarketingSettings';
import CountriesManager from './features/admin/countries/CountriesManager';
import BannerManager from './features/admin/banners/BannerManager';
import ProductList from './features/admin/inventory/ProductList';
import StockPage from './features/admin/inventory/StockPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/branding" replace />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="branding" replace />} />
            <Route path="branding" element={<BrandingSettings />} />
            <Route path="marketing" element={<MarketingSettings />} />
            <Route path="countries" element={<CountriesManager />} />
            <Route path="banners" element={<BannerManager />} />
            <Route path="products" element={<ProductList />} />
            <Route path="stock" element={<StockPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/admin/branding" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
