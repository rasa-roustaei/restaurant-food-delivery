from django.shortcuts import render, get_object_or_404
from django.db.models import Q
from .models import Restaurant
from menu.models import Food

def home(request):
    restaurants = Restaurant.objects.filter(is_active=True).order_by("-created_at")[:12]
    return render(request, "home.html", {"restaurants": restaurants})
def restaurant_list(request):
    q = request.GET.get("q", "").strip()
    restaurants = Restaurant.objects.filter(is_active=True)

    if q:
        restaurants = restaurants.filter(Q(name__icontains=q) | Q(description__icontains=q))

    restaurants = restaurants.order_by("-created_at")
    return render(request, "restaurants/list.html", {"restaurants": restaurants, "q": q})


def restaurant_detail(request, pk: int):
    restaurant = get_object_or_404(Restaurant, pk=pk, is_active=True)
    foods = Food.objects.filter(restaurant=restaurant, is_available=True).order_by("-created_at")
    return render(request, "restaurants/detail.html", {"restaurant": restaurant, "foods": foods})
