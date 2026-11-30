import { useEffect, useState } from 'react';
import { validateProductForm } from '../utils/formatters.js';

const EMPTY_VALUES = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductForm({
  initialValues,
  categories = [],
  submitting = false,
  serverError = null,
  submitLabel = 'Lưu sản phẩm',
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    ...EMPTY_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name ?? '',
        sku: initialValues.sku ?? '',
        category: initialValues.category ?? '',
        price: initialValues.price ?? '',
        stock: initialValues.stock ?? '',
        status: initialValues.status ?? 'active',
      });
    }
  }, [initialValues]);

  useEffect(() => {
    if (serverError && serverError.field) {
      setErrors((prev) => ({
        ...prev,
        [serverError.field]: serverError.message,
      }));
    }
  }, [serverError]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateProductForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    });
  }

  return (
    <form className="product-form" data-testid="product-form" noValidate onSubmit={handleSubmit}>
      {serverError && !serverError.field && (
        <div className="alert-error" data-testid="error-message">
          {serverError.message}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="field-name">Tên sản phẩm</label>
        <input
          id="field-name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          placeholder="Ví dụ: Tiểu thuyết Mùa Gió Chướng"
          className={errors.name ? 'input-error' : ''}
        />
        {errors.name && (
          <p className="field-error" data-testid="field-error-name">
            {errors.name}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="field-sku">SKU</label>
          <input
            id="field-sku"
            name="sku"
            type="text"
            value={values.sku}
            onChange={handleChange}
            placeholder="Ví dụ: VH-00121"
            className={errors.sku ? 'input-error' : ''}
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="field-category">Danh mục</label>
          <select
            id="field-category"
            name="category"
            value={values.category}
            onChange={handleChange}
            className={errors.category ? 'input-error' : ''}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="field-price">Giá (VNĐ)</label>
          <input
            id="field-price"
            name="price"
            type="number"
            min="1"
            step="1000"
            value={values.price}
            onChange={handleChange}
            placeholder="Ví dụ: 135000"
            className={errors.price ? 'input-error' : ''}
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="field-stock">Tồn kho</label>
          <input
            id="field-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 20"
            className={errors.stock ? 'input-error' : ''}
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="field-status">Trạng thái</label>
        <select
          id="field-status"
          name="status"
          value={values.status}
          onChange={handleChange}
          className={errors.status ? 'input-error' : ''}
        >
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
        {errors.status && (
          <p className="field-error" data-testid="field-error-status">
            {errors.status}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Huỷ
        </button>
        <button
          type="submit"
          data-testid="submit-button"
          className="btn-primary"
          disabled={submitting}
        >
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
