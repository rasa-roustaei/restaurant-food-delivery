from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action

from .models import Order
from .serializers import OrderReadSerializer, OrderCreateSerializer

class OrderViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # هر کاربر فقط سفارش‌های خودش
        return Order.objects.filter(user=self.request.user).prefetch_related("items__food").order_by("-created_at")

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        return OrderReadSerializer

    def create(self, request, *args, **kwargs):
        ser = OrderCreateSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        order = ser.save()
        return Response(OrderReadSerializer(order, context={"request": request}).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """
        Cancel an order if it's still pending
        URL: /api/orders/{id}/cancel/
        """
        try:
            order = self.get_queryset().get(pk=pk)
        except Order.DoesNotExist:
            return Response(
                {'detail': 'سفارش یافت نشد'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        # فقط سفارش‌های در حالت pending قابل لغو هستند
        if order.status != 'pending':
            return Response(
                {'detail': 'فقط سفارش‌های در انتظار تایید قابل لغو هستند'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # تغییر وضعیت به canceled
        order.status = 'canceled'
        order.save()
        
        serializer = OrderReadSerializer(order, context={"request": request})
        return Response(serializer.data)