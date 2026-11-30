import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { CategoryProvider } from './context/CategoryContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <CategoryProvider>
        <div className="app-shell">
          <header className="app-header">
            <div className="header-inner">
              <Link to="/products" className="brand-title">
                BookNest Admin
              </Link>
            </div>
          </header>

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Navigate to="/products" replace />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/new" element={<ProductFormPage />} />
              <Route path="/products/:id/edit" element={<ProductFormPage />} />
              <Route path="*" element={<Navigate to="/products" replace />} />
            </Routes>
          </main>
        </div>
      </CategoryProvider>
    </ToastProvider>
  );
}
