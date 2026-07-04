import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface MenuItemApi {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  isVeg: boolean;
  isBestseller?: boolean;
  rating: number;
  totalOrders?: number;
  preparationTime: number;
  spiceLevel?: string;
  category: string;
  restaurantId?: number;
}

export const menuService = {
  getRestaurantMenu: async (restaurantId: number): Promise<MenuItemApi[]> => {
    const response = await api.get(`/restaurants/${restaurantId}/menu`);
    return response.data;
  },

  getAllRestaurantMenu: async (restaurantId: number): Promise<MenuItemApi[]> => {
    const response = await api.get(`/restaurants/${restaurantId}/menu/all`);
    return response.data;
  },

  updateAvailability: async (menuItemId: number, isAvailable: boolean): Promise<MenuItemApi> => {
    const response = await api.put(`/menu-items/${menuItemId}/availability`, { isAvailable });
    return response.data;
  },

  toggleAvailability: async (menuItemId: number): Promise<MenuItemApi> => {
    const response = await api.patch(`/menu-items/${menuItemId}/toggle-availability`);
    return response.data;
  },
};

export default menuService;
