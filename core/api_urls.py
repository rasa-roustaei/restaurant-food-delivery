from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from accounts.api import RegisterView, LogoutView

# old apps
from restaurants.api import RestaurantViewSet
from menu.api import CategoryViewSet, FoodViewSet
from orders.api import OrderViewSet

# new apps
from payment_app.api import TransactionViewSet, PaymentViewSet
from review_app.api import FoodReviewViewSet
from support_app.api import TicketViewSet, TicketMessageViewSet, NotificationViewSet

# restaurant panel
from orders.api_restaurant import RestaurantOrderViewSet, RestaurantFoodViewSet


router = DefaultRouter()

# public/customer
router.register(r"restaurants", RestaurantViewSet, basename="restaurants")
router.register(r"categories", CategoryViewSet, basename="categories")
router.register(r"foods", FoodViewSet, basename="foods")
router.register(r"orders", OrderViewSet, basename="orders")

# payments
router.register(r"transactions", TransactionViewSet, basename="transactions")
router.register(r"payments", PaymentViewSet, basename="payments")

# reviews
router.register(r"reviews", FoodReviewViewSet, basename="reviews")

# support / notifications
router.register(r"tickets", TicketViewSet, basename="tickets")
router.register(r"ticket-messages", TicketMessageViewSet, basename="ticket-messages")
router.register(r"notifications", NotificationViewSet, basename="notifications")

# restaurant dashboard
router.register(r"restaurant/orders", RestaurantOrderViewSet, basename="restaurant-orders")
router.register(r"restaurant/foods", RestaurantFoodViewSet, basename="restaurant-foods")


urlpatterns = [
    path("", include(router.urls)),
    path("auth/token/", obtain_auth_token),
    path("auth/register/", RegisterView.as_view()),
    path("auth/logout/", LogoutView.as_view()),
]
