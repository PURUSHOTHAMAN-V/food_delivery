# TODO: Fix Restaurant Details and Authentication Persistence

## Issue 1: Replace Mock Data in RestaurantDetails with Real API Calls
- [ ] Update RestaurantDetails.tsx to fetch restaurant data from API using restaurantService.getRestaurantById
- [ ] Update RestaurantDetails.tsx to fetch menu items from API using restaurantService.getRestaurantMenu
- [ ] Handle loading and error states properly
- [ ] Transform API response to match component interface

## Issue 2: Fix Authentication Persistence on Page Refresh
- [ ] Modify AuthContext.tsx initializeAuth to fetch user data from API if token exists
- [ ] Add API endpoint or use existing authService to get current user
- [ ] Update user state on successful fetch
- [ ] Handle token invalidation gracefully

## Testing
- [ ] Test RestaurantDetails page loads real data
- [ ] Test user stays logged in after page refresh
- [ ] Test error handling for both features
