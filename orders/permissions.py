from rest_framework import permissions

class IsRestaurantOwner(permissions.BasePermission):
    """
    Permission for restaurant managers/owners only
    """
    def has_permission(self, request, view):
        # Check if user is authenticated and has restaurant_manager role
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'restaurant_manager'
        )
    
    def has_object_permission(self, request, view, obj):
        # For object-level permissions, check if user owns the restaurant
        if hasattr(obj, 'restaurant'):
            return obj.restaurant.owner == request.user
        elif hasattr(obj, 'owner'):
            return obj.owner == request.user
        return False
