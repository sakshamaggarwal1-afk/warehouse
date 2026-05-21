import api1 from './apis/api1'

export const sensorService = {
  getSensors: () => api1.get('/sensors'),

  createSensor: (payload: Record<string, unknown>) =>
    api1.post('/sensors', payload),

  updateSensor: (
    id: string,
    payload: Record<string, unknown>
  ) => api1.put(`/sensors/${id}`, payload),

  deleteSensor: (id: string) =>
    api1.del(`/sensors/${id}`),
}