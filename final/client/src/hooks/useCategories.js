import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { categoriesAPI } from '../api/categories';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await categoriesAPI.getAll();
      return Array.isArray(data) ? data : (data.categories || []);
    },
  });
};

export const useCategoryMutations = () => {
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: (payload) => categoriesAPI.create(payload),
    onSuccess: async () => {
      toast.success('Категорію створено');
      await qc.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка створення'),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }) => categoriesAPI.update(id, payload),
    onSuccess: async () => {
      toast.success('Категорію оновлено');
      await qc.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка оновлення'),
  });

  const remove = useMutation({
    mutationFn: (id) => categoriesAPI.delete(id),
    onSuccess: async () => {
      toast.success('Категорію видалено');
      await qc.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Не можна видалити (є товари)'),
  });

  return { create, update, remove };
};
