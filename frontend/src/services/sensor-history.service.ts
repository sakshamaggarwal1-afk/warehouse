import axios from "axios";

const API_URL = "http://localhost:5000";

export interface SensorHistoryParams {
  warehouseId: string;
  sensorId?: string;
  from: string;
  to: string;
  page?: number;
  limit?: number;
}

export const sensorHistoryService = {
  getAnalytics: async (params: SensorHistoryParams) => {
    const response = await axios.get(`${API_URL}/sensor-history/analytics`, {
      params,
    });

    return response.data;
  },
};
