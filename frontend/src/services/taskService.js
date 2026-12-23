import api from './api';

export const taskService = {
  async getTasks(params = {}) {
    const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        acc[key] = value;
      }
      return acc;
    }, {});
    const { data } = await api.get('/tasks', { params: cleanParams });
    return data;
  },

  async getTaskById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  async createTask(payload) {
    const { data } = await api.post('/tasks', payload);
    return data;
  },

  async updateTask(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },

  async deleteTask(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },

  async getDashboardStats() {
    const { data } = await api.get('/tasks/dashboard/stats');
    return data;
  },
};
