import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productsAPI } from '../api/products';

const normalizeProducts = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  return [];
};

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await productsAPI.getAll();
      return normalizeProducts(data);
    },
  });
};

export const useProduct = (id) => {
  return useQuery({
    queryKey: ['product', id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await productsAPI.getById(id);
      return data?.product || data;
    },
  });
};

export const useProductMutations = () => {
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: (payload) => productsAPI.create(payload),
    onSuccess: async () => {
      toast.success('Товар створено');
      await qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка створення'),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }) => productsAPI.update(id, payload),
    onSuccess: async () => {
      toast.success('Товар оновлено');
      await qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка оновлення'),
  });

  const remove = useMutation({
    mutationFn: (id) => productsAPI.delete(id),
    onSuccess: async () => {
      toast.success('Товар видалено');
      await qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка видалення'),
  });

  return { create, update, remove };
};
