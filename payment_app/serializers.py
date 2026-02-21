from rest_framework import serializers
from .models import Transaction
from orders.models import Order

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = "__all__"

class CheckoutSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()

    def create(self, validated_data):
        request = self.context["request"]
        user = request.user
        order = Order.objects.get(id=validated_data["order_id"], user=user)

        tx = Transaction.objects.create(
            user=user,
            order=order,
            amount=order.final_price,
        )
        return tx
