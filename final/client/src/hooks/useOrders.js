import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ordersAPI } from '../api/orders';

const normalizeOrders = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  return [];
};

export const useOrders = (enabled = true) => {
  return useQuery({
    queryKey: ['orders'],
    enabled,
    queryFn: async () => {
      const { data } = await ordersAPI.getAll();
      return normalizeOrders(data);
    },
  });
};

export const useOrderMutations = () => {
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: (payload) => ordersAPI.create(payload),
    onSuccess: async () => {
      toast.success('Замовлення створено');
      await qc.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка створення замовлення'),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => ordersAPI.updateStatus(id, status),
    onSuccess: async () => {
      toast.success('Статус оновлено');
      await qc.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Помилка статусу'),
  });

  return { create, updateStatus };
};
