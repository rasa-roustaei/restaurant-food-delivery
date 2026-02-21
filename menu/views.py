from django.shortcuts import render, get_object_or_404
from .models import Food
from django.db.models import Avg

def food_detail(request, pk):
    food = get_object_or_404(Food, pk=pk, is_available=True)

    reviews = food.reviews.select_related("user").order_by("-created_at")
    avg_rating = reviews.aggregate(avg=Avg("rating"))["avg"] or 0

    return render(request, "foods/detail.html", {
        "food": food,
        "reviews": reviews,
        "avg_rating": round(avg_rating, 1),
    })



