from django.urls import path
from . import views

urlpatterns = [
    path("orders/<int:order_id>/issue/", views.report_issue, name="report_issue"),
    path("orders/<int:order_id>/issue/", views.report_issue, name="report_issue"),
    path("foods/<int:food_id>/review/", views.add_review, name="add_review"),


]
