import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import LoginPage from '@/features/auth/pages/login-page';
import DashboardPage from '@/features/dashboard/pages/dashboard-page';

import DashboardLayout from '@/layouts/dashboard-layout';
import ProtectedRoute from './protected-route';
import ProductsPage from '@/features/products/pages/products-page';
import CreateProductPage from '@/features/products/pages/create-product-page';
import EditProductPage from '@/features/products/pages/edit-product-page';
import CategoriesPage from '@/features/categories/pages/categories-page';
import CreateCategoryPage from '@/features/categories/pages/create-category-page';
import EditCategoryPage from '@/features/categories/pages/edit-category-page';
import CreateBrandPage from '@/features/brand/pages/create-brand-page';
import BrandsPage from '@/features/brand/pages/brand-page';
import EditBrandPage from '@/features/brand/pages/edit-brand-page';
import OrdersPage from '@/features/orders/pages/orders-page';
import OrderDetailsPage from '@/features/orders/pages/order-details-page';
import CouponsPage from '@/features/coupons/pages/coupons-page';
import ReviewsPage from '@/features/reviews/pages/reviews-page';
import InventoryPage from '@/features/inventory/pages/inventory-page';
import SettingsPage from '@/features/settings/pages/settings-page';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold text-[#171C2C]">{title}</h1>

      <p className="text-sm text-slate-500">This page is under development.</p>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<CreateProductPage />} />
            <Route
              path="products/:productId/edit"
              element={<EditProductPage />}
            />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="categories/create" element={<CreateCategoryPage />} />
            <Route
              path="categories/:categoryId/edit"
              element={<EditCategoryPage />}
            />

            <Route path="/brands" element={<BrandsPage />} />
            <Route path="brands/create" element={<CreateBrandPage />} />
            <Route path="brands/:brandId/edit" element={<EditBrandPage />} />

            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage />} />

            <Route path="coupons" element={<CouponsPage />} />

            <Route path="reviews" element={<ReviewsPage />} />

            <Route path="inventory" element={<InventoryPage />} />

            <Route path="settings" element={<SettingsPage />} />

            <Route
              path="/customers"
              element={<PlaceholderPage title="Customers" />}
            />
          </Route>
        </Route>

        {/* Not Found */}
        <Route
          path="*"
          element={
            <div className="p-8 text-2xl font-bold text-[#171C2C]">
              404 - Page Not Found
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
