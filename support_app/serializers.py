from rest_framework import serializers
from .models import Ticket, TicketMessage, Notification

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "user", "restaurant", "order", "subject", "status", "created_at"]
        read_only_fields = ["user", "created_at"]

class TicketMessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source="sender.username", read_only=True)

    class Meta:
        model = TicketMessage
        fields = ["id", "ticket", "sender_username", "message", "created_at"]
        read_only_fields = ["created_at"]

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "text", "is_read", "created_at"]
