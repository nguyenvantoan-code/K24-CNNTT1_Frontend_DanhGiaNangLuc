import { STATUS_LABELS, formatPrice, getCategoryName } from '../utils/formatters.js';

export default function ProductRow({ product, categoryMap, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  const statusLabel = STATUS_LABELS[product.status] || product.status;
  const categoryLabel = getCategoryName(product.category, categoryMap);

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU" className="cell-sku">
        {product.sku}
      </td>
      <td data-label="Danh mục" className="cell-category">
        {categoryLabel}
      </td>
      <td data-label="Giá" className="cell-price">
        {formatPrice(product.price)}
      </td>
      <td data-label="Tồn kho" className={product.stock === 0 ? 'cell-stock stock-empty' : 'cell-stock'}>
        {product.stock === 0 ? 'Hết sách' : product.stock}
      </td>
      <td data-label="Trạng thái" className="cell-status">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {statusLabel}
        </span>
      </td>
      <td data-label="Thao tác" className="cell-actions">
        <div className="action-group">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-action btn-edit"
            onClick={() => onEdit?.(product.id)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-action btn-delete"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
