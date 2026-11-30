import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useCategories } from '../context/CategoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { categories } = useCategories();
  const { showToast } = useToast();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    if (!isEdit) return undefined;

    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await api.get(`/products/${id}`, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setInitialValues(res.data);
        }
      } catch (err) {
        if (
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED' ||
          controller.signal.aborted
        ) {
          return;
        }
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || err.message || 'Không thể tải thông tin sản phẩm');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id, isEdit]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError(null);

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) {
        setServerError({ message: 'Không tìm thấy sản phẩm' });
      } else if (data?.field) {
        setServerError({ field: data.field, message: data.message });
      } else {
        setServerError({ message: data?.message || err.message || 'Có lỗi xảy ra khi lưu sản phẩm' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container form-page">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải thông tin sản phẩm...
        </div>
      )}

      {!loading && loadError && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{loadError}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/products')}
          >
            Quay lại danh sách
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <div className="card form-card">
          <ProductForm
            initialValues={initialValues}
            categories={categories}
            submitting={submitting}
            serverError={serverError}
            submitLabel={isEdit ? 'Cập nhật' : 'Lưu sản phẩm'}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/products')}
          />
        </div>
      )}
    </section>
  );
}
