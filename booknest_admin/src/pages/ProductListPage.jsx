import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useCategories } from '../context/CategoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { categoryMap } = useCategories();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get('/products', {
          params: { page: 1, limit: 8 },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setProducts(res.data.data || []);
        }
      } catch (err) {
        if (
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED' ||
          controller.signal.aborted
        ) {
          return;
        }
        const message = err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [reloadKey]);

  function handleRetry() {
    setReloadKey((k) => k + 1);
  }

  async function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setDeletingProduct(null);
      showToast('Đã xoá sản phẩm');
      setReloadKey((k) => k + 1);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Không thể xoá sản phẩm';
      showToast(msg);
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <h1 className="page-title">Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-secondary"
            onClick={handleRetry}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryMap={categoryMap}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={(product) => setDeletingProduct(product)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        message={
          deletingProduct
            ? `Bạn có chắc chắn muốn xoá sản phẩm "${deletingProduct.name}"?`
            : ''
        }
        confirming={isDeleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
