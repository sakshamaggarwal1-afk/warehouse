import api1 from './apis/api1'

export const warehouseService = {
  getWarehouses: () => api1.get('/warehouses'),

  createWarehouse: (payload: Record<string, unknown>) =>
    api1.post('/warehouses', payload),

  updateWarehouse: (
    id: string,
    payload: Record<string, unknown>
  ) => api1.put(`/warehouses/${id}`, payload),

  deleteWarehouse: (id: string) =>
    api1.del(`/warehouses/${id}`),
}