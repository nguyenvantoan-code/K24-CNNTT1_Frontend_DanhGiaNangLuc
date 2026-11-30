import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const q = params.q ?? '';
  const category = params.category ?? '';
  const status = params.status ?? '';
  const page = params.page ?? 1;
  const limit = params.limit ?? 8;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const queryParams = { page, limit };
        if (q) queryParams.q = q;
        if (category) queryParams.category = category;
        if (status) queryParams.status = status;

        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setData(res.data.data || []);
          setTotal(res.data.total ?? 0);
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

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}
