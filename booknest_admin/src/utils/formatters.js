import { categoryNames as defaultCategoryNames } from '../data/sample.js';

export const STATUS_LABELS = {
  active: 'Đang phát hành',
  inactive: 'Ngừng phát hành',
};

export function formatPrice(price) {
  const num = Number(price);
  if (Number.isNaN(num)) return '0 ₫';
  return `${num.toLocaleString('vi-VN')} ₫`;
}

export function getCategoryName(categoryId, categoryMap) {
  if (categoryMap && categoryMap[categoryId]) {
    return categoryMap[categoryId];
  }
  return defaultCategoryNames[categoryId] || categoryId || '';
}

const SKU_REGEX = /^[A-Z]{2}-\d{5}$/;

export function validateProductForm(values) {
  const errors = {};
  const trimmedName = typeof values.name === 'string' ? values.name.trim() : '';
  if (!trimmedName) {
    errors.name = 'Tên sản phẩm không được để trống';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  const sku = typeof values.sku === 'string' ? values.sku.trim() : '';
  if (!sku) {
    errors.sku = 'SKU không được để trống';
  } else if (!SKU_REGEX.test(sku)) {
    errors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const rawPrice = values.price === '' || values.price === null || values.price === undefined
    ? ''
    : String(values.price).trim();
  const priceNum = Number(rawPrice);
  if (rawPrice === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const rawStock = values.stock === '' || values.stock === null || values.stock === undefined
    ? ''
    : String(values.stock).trim();
  const stockNum = Number(rawStock);
  if (rawStock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  if (!['active', 'inactive'].includes(values.status)) {
    errors.status = 'Trạng thái không hợp lệ';
  }

  return errors;
}
