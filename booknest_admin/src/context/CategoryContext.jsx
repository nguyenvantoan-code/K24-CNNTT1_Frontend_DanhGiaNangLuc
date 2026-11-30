import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';
import { categoryNames as fallbackCategoryNames } from '../data/sample.js';

const CategoryContext = createContext(null);

const DEFAULT_CATEGORIES = Object.entries(fallbackCategoryNames).map(([id, name]) => ({
  id,
  name,
}));

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const res = await api.get('/categories', { signal: controller.signal });
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        // Fallback so UI still renders category names if categories endpoint fails
        setCategories(
          Object.entries(fallbackCategoryNames).map(([id, name]) => ({ id, name })),
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCategories();
    return () => controller.abort();
  }, []);

  const categoryMap = categories.reduce(
    (acc, cat) => {
      acc[cat.id] = cat.name;
      return acc;
    },
    { ...fallbackCategoryNames },
  );

  return (
    <CategoryContext.Provider value={{ categories, categoryMap, loading }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoryContext);
  if (!ctx) {
    throw new Error('useCategories must be used within CategoryProvider');
  }
  return ctx;
}
