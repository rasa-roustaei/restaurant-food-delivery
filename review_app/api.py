from rest_framework import viewsets, permissions
from .models import FoodReview
from .serializers import FoodReviewSerializer

class FoodReviewViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    serializer_class = FoodReviewSerializer

    def get_queryset(self):
        food_id = self.request.query_params.get("food")
        qs = FoodReview.objects.all()
        if food_id:
            qs = qs.filter(food_id=food_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
