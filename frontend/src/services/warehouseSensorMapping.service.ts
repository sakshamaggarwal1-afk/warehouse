// services/warehouseSensorMapping.service.ts

import api1 from './apis/api1'

export const warehouseSensorMappingService = {
  getMappings: () =>
    api1.get('/warehouse-sensor-mapping'),

  createMapping: (
    payload: Record<string, unknown>
  ) =>
    api1.post(
      '/warehouse-sensor-mapping',
      payload
    ),

  deleteMapping: (id: string) =>
    api1.del(`/warehouse-sensor-mapping/${id}`),
}