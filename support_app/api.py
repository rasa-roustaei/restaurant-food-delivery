from rest_framework import viewsets, permissions
from .models import Ticket, TicketMessage, Notification
from .serializers import TicketSerializer, TicketMessageSerializer, NotificationSerializer

class TicketViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TicketSerializer

    def get_queryset(self):
        return Ticket.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class TicketMessageViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TicketMessageSerializer

    def get_queryset(self):
        # فقط پیام‌های تیکت‌های خود کاربر
        return TicketMessage.objects.filter(ticket__user=self.request.user).order_by("created_at")

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

class NotificationViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by("-created_at")
