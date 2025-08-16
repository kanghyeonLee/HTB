class ApiClient {
  constructor() {
    this.baseURL = '';
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.reload();
        return;
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Request failed');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { method: 'GET', ...options });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });
  }

  put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    });
  }

  postFormData(endpoint, formData, options = {}) {
    return this.request(endpoint, {
      method: 'POST',
      headers: {
        ...options.headers,
      },
      body: formData,
      ...options,
    });
  }

  putFormData(endpoint, formData, options = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      headers: {
        ...options.headers,
      },
      body: formData,
      ...options,
    });
  }
}

export default new ApiClient();