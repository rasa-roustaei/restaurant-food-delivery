from rest_framework import viewsets, permissions
from .permissions import IsRestaurantOwner
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Order
from .serializers import OrderReadSerializer
from menu.models import Food
from menu.serializers import FoodSerializer


class RestaurantOrderViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated, IsRestaurantOwner]
    """
    سفارش‌هایی که به رستوران مربوط هستند
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderReadSerializer

    def get_queryset(self):
        # فقط سفارش‌های رستوران خود کاربر
        return Order.objects.filter(
            restaurant__owner=self.request.user
        ).order_by("-created_at")

    @action(detail=True, methods=["post"])
    def change_status(self, request, pk=None):
        order = self.get_object()
        status = request.data.get("status")

        if status not in dict(Order.STATUS_CHOICES):
            return Response({"detail": "Invalid status"}, status=400)

        order.status = status
        order.save()
        return Response({"detail": "Status updated"})


class RestaurantFoodViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated, IsRestaurantOwner]
    """
    غذاهای رستوران
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FoodSerializer

    def get_queryset(self):
        return Food.objects.all()
