import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: async (username, password) => {
    const response = await apiClient.post("/auth/login", {
      username,
      password,
    });
    return response.data;
  },
};

// Dashboard Services
export const dashboardService = {
  getDashboard: async () => {
    const response = await apiClient.get("/dashboard");
    return response.data;
  },
};

// Siswa (Student) Services
export const siswaService = {
  getAll: async () => {
    const response = await apiClient.get("/siswa");
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/siswa/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await apiClient.post("/siswa", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await apiClient.put(`/siswa/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/siswa/${id}`);
    return response.data;
  },
};

export default apiClient;
