import apiClient from './apiClient';

export const authService = {
  async login(username, password) {
    return apiClient.post('/api/login', { username, password });
  },

  async register(userData) {
    return apiClient.post('/api/register', userData);
  },

  async checkUsername(username) {
    return apiClient.get(`/api/check-username?username=${username}`);
  },

  async checkEmail(email) {
    return apiClient.get(`/api/check-email?email=${email}`);
  },

  async checkPhone(phone) {
    return apiClient.get(`/api/check-phone?phone=${phone}`);
  },

  async getProfile() {
    return apiClient.get('/api/profile');
  },

  async updateProfile(formData) {
    return apiClient.putFormData('/api/profile', formData);
  }
};