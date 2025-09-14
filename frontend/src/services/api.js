import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Configurar axios
const apiClient = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API de Barberos
export const barbersAPI = {
  getAll: () => apiClient.get('/barberos'),
  getById: (id) => apiClient.get(`/barberos/${id}`),
  create: (barbero) => apiClient.post('/barberos', barbero),
};

// API de Servicios
export const servicesAPI = {
  getAll: () => apiClient.get('/servicios'),
  create: (servicio) => apiClient.post('/servicios', servicio),
};

// API de Citas
export const appointmentsAPI = {
  getAll: () => apiClient.get('/citas'),
  getByBarberId: (barberId) => apiClient.get(`/citas/barbero/${barberId}`),
  create: (cita) => apiClient.post('/citas', cita),
  updateStatus: (citaId, status) => apiClient.put(`/citas/${citaId}/status`, { status }),
};

// API de Disponibilidad
export const availabilityAPI = {
  getAvailability: (barberId, fecha) => apiClient.get(`/disponibilidad/${barberId}/${fecha}`),
};

export default apiClient;