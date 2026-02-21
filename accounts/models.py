from django.db import models

from django.conf import settings
from django.db import models

class Profile(models.Model):
    ROLE_CHOICES = (
        ("customer", "Customer"),
        ("restaurant_manager", "Restaurant Manager"),
        ("admin", "Admin"),
    )

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role = models.CharField(max_length=32, choices=ROLE_CHOICES, default="customer")
    phone = models.CharField(max_length=32, blank=True)
    address_default = models.TextField(blank=True)

    def __str__(self):
        return f"{self.user.username} ({self.role})"
