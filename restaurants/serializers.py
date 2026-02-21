from rest_framework import serializers
from .models import Restaurant

class RestaurantSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source="owner.username", read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            "id",
            "owner",
            "owner_username",
            "name",
            "description",
            "address",
            "delivery_radius_km",
            "delivery_fee",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", "owner_username"]
