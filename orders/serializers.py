from rest_framework import serializers
from .models import Order, OrderItem
from menu.models import Food

class OrderItemReadSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source="food.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "food", "food_name", "quantity", "unit_price", "line_total"]

class OrderReadSerializer(serializers.ModelSerializer):
    items = OrderItemReadSerializer(many=True, read_only=True)
    restaurant_name = serializers.CharField(source="restaurant.name", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "user", "restaurant", "restaurant_name",
            "status",
            "total_price", "delivery_fee", "final_price",
            "created_at",
            "items",
        ]

class OrderItemCreateSerializer(serializers.Serializer):
    food_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)

class OrderCreateSerializer(serializers.Serializer):
    restaurant_id = serializers.IntegerField()
    items = OrderItemCreateSerializer(many=True)

    def validate(self, attrs):
        if not attrs.get("items"):
            raise serializers.ValidationError("items cannot be empty")
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        user = request.user

        restaurant_id = validated_data["restaurant_id"]
        items_data = validated_data["items"]

        from restaurants.models import Restaurant
        restaurant = Restaurant.objects.get(id=restaurant_id)

        # Create order
        order = Order.objects.create(
            user=user,
            restaurant=restaurant,
            status="pending",
            delivery_fee=restaurant.delivery_fee,
            total_price=0,
            final_price=0,
        )

        total = 0
        # Create items
        for it in items_data:
            food = Food.objects.select_related("restaurant").get(id=it["food_id"])

            # جلوگیری از سفارش از رستوران متفاوت
            if food.restaurant_id != restaurant.id:
                raise serializers.ValidationError("All items must belong to the same restaurant.")

            qty = int(it["quantity"])

            # قیمت نهایی غذا (اگر متد final_price داری)
            unit_price = food.final_price() if hasattr(food, "final_price") else food.price
            line_total = unit_price * qty

            OrderItem.objects.create(
                order=order,
                food=food,
                quantity=qty,
                unit_price=unit_price,
                line_total=line_total,
            )
            total += line_total

        order.total_price = total
        order.final_price = total + order.delivery_fee
        order.save(update_fields=["total_price", "final_price"])

        return order
