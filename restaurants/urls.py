from django.urls import path
from . import views

app_name = "restaurants"

urlpatterns = [
    path("", views.home, name="home"),
    path("restaurants/", views.restaurant_list, name="list"),
    path("restaurants/<int:pk>/", views.restaurant_detail, name="detail"),
]
