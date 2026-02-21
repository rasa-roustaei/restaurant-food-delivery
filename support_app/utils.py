from .models import Notification

def notify_user(user, text: str):
    Notification.objects.create(user=user, text=text)
