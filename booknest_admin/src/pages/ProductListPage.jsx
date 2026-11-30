import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useCategories } from '../context/CategoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 8;

function parsePositivePage(rawPage) {
  if (rawPage === null || rawPage === '') return 1;
  const parsed = Number(rawPage);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return parsed;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, categoryMap } = useCategories();
  const { showToast } = useToast();

  const urlQ = (searchParams.get('q') || '').trim();
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = searchParams.get('page');
  const urlPage = parsePositivePage(rawPage);

  const [searchInput, setSearchInput] = useState(urlQ);
  const [reloadKey, setReloadKey] = useState(0);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 500);

  // Sync input when URL changes via Back/Forward or direct navigation
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  function updateSearchParams(updates, replace = false) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, val]) => {
          if (val === '' || val === null || val === undefined || (key === 'page' && Number(val) <= 1)) {
            next.delete(key);
          } else {
            next.set(key, String(val));
          }
        });
        return next;
      },
      { replace },
    );
  }

  // Normalize invalid page parameter like page=-3 or page=abc
  useEffect(() => {
    if (rawPage !== null && String(urlPage) !== rawPage && !(urlPage === 1 && rawPage === '')) {
      updateSearchParams({ page: urlPage }, true);
    }
  }, [rawPage, urlPage]);

  // Apply debounced search input to URL and reset to page 1
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlQ) {
      updateSearchParams({ q: trimmed, page: 1 });
    }
  }, [debouncedSearch]);

  const { data: products, total, loading, error } = useProductSearch(
    {
      q: urlQ,
      category: urlCategory,
      status: urlStatus,
      page: urlPage,
      limit: PAGE_LIMIT,
    },
    reloadKey,
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Clamp out-of-range page (e.g. page=999) back to valid range once data loads
  useEffect(() => {
    if (!loading && !error && urlPage > totalPages) {
      updateSearchParams({ page: totalPages }, true);
    }
  }, [loading, error, urlPage, totalPages]);

  function handleCategoryChange(e) {
    updateSearchParams({ category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    updateSearchParams({ status: e.target.value, page: 1 });
  }

  function handleRetry() {
    setReloadKey((k) => k + 1);
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateSearchParams({ page: nextPage });
  }

  async function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      const wasLastOnPage = products.length === 1 && urlPage > 1;
      setDeletingProduct(null);
      showToast('Đã xoá sản phẩm');
      if (wasLastOnPage) {
        updateSearchParams({ page: urlPage - 1 }, true);
      } else {
        setReloadKey((k) => k + 1);
      }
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

      <div className="filter-bar">
        <input
          type="search"
          data-testid="search-input"
          className="filter-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Tìm kiếm sản phẩm"
        />

        <select
          data-testid="category-filter"
          className="filter-select"
          value={urlCategory}
          onChange={handleCategoryChange}
          aria-label="Lọc theo danh mục"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          className="filter-select"
          value={urlStatus}
          onChange={handleStatusChange}
          aria-label="Lọc theo trạng thái"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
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
          Không có sản phẩm nào phù hợp.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(product) => setDeletingProduct(product)}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn-secondary"
              disabled={urlPage <= 1}
              onClick={() => handlePageChange(urlPage - 1)}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {urlPage} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn-secondary"
              disabled={urlPage >= totalPages}
              onClick={() => handlePageChange(urlPage + 1)}
            >
              Sau
            </button>
          </div>
        </>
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
