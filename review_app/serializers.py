from rest_framework import serializers
from .models import FoodReview

class FoodReviewSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = FoodReview
        fields = "__all__"

