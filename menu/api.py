from rest_framework.viewsets import ModelViewSet
from .models import Category, Food
from .serializers import CategorySerializer, FoodSerializer

class CategoryViewSet(ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer

class FoodViewSet(ModelViewSet):
    queryset = Food.objects.select_related("restaurant", "category").all().order_by("-created_at")
    serializer_class = FoodSerializer

    # فیلتر ساده با query params:
    # /api/foods/?restaurant=1
    # /api/foods/?category=2
    def get_queryset(self):
        qs = super().get_queryset()
        restaurant_id = self.request.query_params.get("restaurant")
        category_id = self.request.query_params.get("category")
        if restaurant_id:
            qs = qs.filter(restaurant_id=restaurant_id)
        if category_id:
            qs = qs.filter(category_id=category_id)
        return qs
