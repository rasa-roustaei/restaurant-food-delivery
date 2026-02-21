from django.urls import path
from . import views

app_name = "orders"

urlpatterns = [
    # cart
    path("cart/", views.cart_detail, name="cart_detail"),
    path("cart/add/", views.cart_add, name="cart_add"),
    path("cart/remove/", views.cart_remove, name="cart_remove"),

    # checkout + create order
    path("checkout/", views.checkout, name="checkout"),
    path("orders/create/", views.create_order, name="create_order"),

    # order detail
    path("orders/<int:pk>/", views.order_detail, name="order_detail"),

    # manager dashboard
    path("dashboard/orders/", views.manager_orders, name="manager_orders"),
    path("dashboard/orders/<int:pk>/status/", views.manager_update_order_status, name="manager_update_order_status"),
    path("orders/<int:pk>/cancel/", views.cancel_order, name="cancel_order"),
    path("profile/orders/", views.my_orders, name="my_orders"),
    path("dashboard/reports/", views.manager_reports, name="manager_reports"),
    path("dashboard/menu/", views.manager_menu),
    path("dashboard/menu/new/", views.manager_menu_new),
    path("dashboard/menu/<int:pk>/edit/", views.manager_menu_edit),
    path("dashboard/menu/<int:pk>/delete/", views.manager_menu_delete),
  
]
