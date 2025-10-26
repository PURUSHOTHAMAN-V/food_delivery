import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisine: string[];
  rating: number;
  reviewCount?: number;
  deliveryTime: string;
  deliveryFee?: number;
  minimumOrder?: number;
  image: string;
  coverImage?: string;
  isOpen?: boolean;
  distance: number;
  location: string;
  address?: string;
  phone?: string;
  tags?: string[];
  openingHours?: string;
  isVeg: boolean;
  priceRange: number[];
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable?: boolean;
  isVeg: boolean;
  isBestseller?: boolean;
  rating: number;
  totalOrders?: number;
  preparationTime: number;
  spiceLevel?: string;
  category: string;
}

export interface RestaurantFilters {
  search?: string;
  cuisine?: string;
  minRating?: number;
  maxDeliveryFee?: number;
  isVegOnly?: boolean;
  sortBy?: 'rating' | 'deliveryTime' | 'deliveryFee' | 'distance';
  latitude?: number;
  longitude?: number;
}

export interface RestaurantRequest {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  email: string;
  phoneNumber: string;
  deliveryFee: number;
  minOrderAmount: number;
  estimatedDeliveryTime: number;
  openingTime: string;
  closingTime: string;
  imageUrl?: string;
  coverImageUrl?: string;
  latitude?: number;
  longitude?: number;
  isOpen: boolean;
  isFeatured: boolean;
  isActive: boolean;
  cuisineIds: number[];
}

export interface MenuItemRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isSpicy: boolean;
  isAvailable: boolean;
  isBestseller: boolean;
  preparationTime: number;
  calories?: number;
}

export interface RestaurantResponse {
  id: number;
  name: string;
  description: string;
  address: string;
  city?: string;
  state?: string;
  postalCode?: string;
  email: string;
  phoneNumber: string;
  deliveryFee: number;
  minOrderAmount: number;
  estimatedDeliveryTime: number;
  openingTime: string;
  closingTime: string;
  imageUrl?: string;
  coverImageUrl?: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  totalRatings: number;
  isOpen: boolean;
  isFeatured: boolean;
  isActive: boolean;
  owner: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  cuisines: {
    id: number;
    name: string;
    description: string;
    imageUrl?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemResponse {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isSpicy: boolean;
  isAvailable: boolean;
  isBestseller: boolean;
  preparationTime: number;
  calories?: number;
  rating: number;
  totalRatings: number;
  orderCount: number;
  restaurant: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export const restaurantService = {
  // Get all restaurants with optional filters
  getRestaurants: async (filters?: RestaurantFilters) => {
    try {
      const response = await api.get('/restaurants', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurants');
    }
  },

  // Get restaurant by ID
  getRestaurantById: async (id: number): Promise<Restaurant> => {
    try {
      const response = await api.get(`/restaurants/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurant details');
    }
  },

  // Get restaurant menu
  getRestaurantMenu: async (restaurantId: number): Promise<MenuItem[]> => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/menu`);
      return response.data.content || response.data; // Handle paginated response
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch menu');
    }
  },

  // Get nearby restaurants
  getNearbyRestaurants: async (latitude: number, longitude: number, radius = 10) => {
    try {
      const response = await api.get('/restaurants/nearby', {
        params: { latitude, longitude, radius }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch nearby restaurants');
    }
  },

  // Search restaurants
  searchRestaurants: async (query: string) => {
    try {
      const response = await api.get('/restaurants/search', {
        params: { q: query }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Search failed');
    }
  },

  // Get restaurant reviews
  getRestaurantReviews: async (restaurantId: number) => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/reviews`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
    }
  },

  // Add restaurant to favorites
  addToFavorites: async (restaurantId: number) => {
    try {
      const response = await api.post(`/restaurants/${restaurantId}/favorite`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add to favorites');
    }
  },

  // Remove restaurant from favorites
  removeFromFavorites: async (restaurantId: number) => {
    try {
      const response = await api.delete(`/restaurants/${restaurantId}/favorite`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove from favorites');
    }
  },

  // Get user's favorite restaurants
  getFavoriteRestaurants: async () => {
    try {
      const response = await api.get('/restaurants/favorites');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch favorites');
    }
  },

  // Get cuisines list
  getCuisines: async () => {
    try {
      const response = await api.get('/restaurants/cuisines');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cuisines');
    }
  },

  // Restaurant Owner Methods

  // Create restaurant
  createRestaurant: async (request: RestaurantRequest): Promise<RestaurantResponse> => {
    try {
      const response = await api.post('/restaurants', request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create restaurant');
    }
  },

  // Update restaurant
  updateRestaurant: async (id: number, request: RestaurantRequest): Promise<RestaurantResponse> => {
    try {
      const response = await api.put(`/restaurants/${id}`, request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update restaurant');
    }
  },

  // Get my restaurants (restaurant owner only)
  getMyRestaurants: async (): Promise<RestaurantResponse[]> => {
    try {
      const response = await api.get('/restaurants/my-restaurants');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch your restaurants');
    }
  },

  // Delete restaurant
  deleteRestaurant: async (id: number): Promise<void> => {
    try {
      await api.delete(`/restaurants/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete restaurant');
    }
  },

  // Toggle restaurant status (open/closed)
  toggleRestaurantStatus: async (id: number): Promise<RestaurantResponse> => {
    try {
      const response = await api.patch(`/restaurants/${id}/toggle-status`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to toggle restaurant status');
    }
  },

  // Menu Item Management Methods

  // Create menu item
  createMenuItem: async (restaurantId: number, request: MenuItemRequest): Promise<MenuItemResponse> => {
    try {
      const response = await api.post(`/restaurants/${restaurantId}/menu`, request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create menu item');
    }
  },

  // Update menu item
  updateMenuItem: async (restaurantId: number, menuItemId: number, request: MenuItemRequest): Promise<MenuItemResponse> => {
    try {
      const response = await api.put(`/restaurants/${restaurantId}/menu/${menuItemId}`, request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update menu item');
    }
  },

  // Delete menu item
  deleteMenuItem: async (restaurantId: number, menuItemId: number): Promise<void> => {
    try {
      await api.delete(`/restaurants/${restaurantId}/menu/${menuItemId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete menu item');
    }
  },

  // Toggle menu item availability
  toggleMenuItemAvailability: async (restaurantId: number, menuItemId: number): Promise<MenuItemResponse> => {
    try {
      const response = await api.patch(`/restaurants/${restaurantId}/menu/${menuItemId}/toggle-availability`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to toggle menu item availability');
    }
  },

  // Get menu item categories for a restaurant
  getMenuCategories: async (restaurantId: number): Promise<string[]> => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/menu/categories`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch menu categories');
    }
  },
};

export default restaurantService;
