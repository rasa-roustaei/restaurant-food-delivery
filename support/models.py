from django.db import models
from django.conf import settings
from orders.models import Order
from menu.models import Food

class IssueReport(models.Model):
    STATUS_CHOICES = (
        ("open", "Open"),
        ("closed", "Closed"),
    )

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="issues")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    title = models.CharField(max_length=200)
    description = models.TextField()

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="open")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Issue #{self.id} - Order #{self.order.id}"
    
  

class Review(models.Model):
   
    food = models.ForeignKey(Food, on_delete=models.CASCADE, related_name="support_reviews")

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    rating = models.PositiveIntegerField(default=5)  # 1 تا 5
    comment = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("food", "user")  # هر کاربر فقط یکبار برای هر غذا

    def __str__(self):
        return f"{self.food.name} - {self.user.username} ({self.rating})"

