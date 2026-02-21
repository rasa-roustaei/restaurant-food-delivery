from django.urls import path
from . import views

app_name = "menu"

urlpatterns = [
    path("foods/<int:pk>/", views.food_detail, name="food_detail"),
]
