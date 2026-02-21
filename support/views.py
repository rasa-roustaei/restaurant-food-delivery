from django.shortcuts import render

from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST
from orders.models import Order
from .models import IssueReport

from menu.models import Food
from .models import Review

@login_required
@require_POST
def report_issue(request, order_id):
    order = get_object_or_404(Order, id=order_id, user=request.user)
    title = request.POST.get("title", "").strip()
    desc = request.POST.get("description", "").strip()

    IssueReport.objects.create(order=order, user=request.user, title=title, description=desc, status="open")
    return redirect(f"/orders/{order.id}/")


@login_required
@require_POST
def add_review(request, food_id):
    food = get_object_or_404(Food, id=food_id, is_available=True)

    rating = int(request.POST.get("rating", "5"))
    comment = request.POST.get("comment", "").strip()

    if rating < 1: rating = 1
    if rating > 5: rating = 5

    # اگر قبلاً داده بود، آپدیت کن
    Review.objects.update_or_create(
        food=food,
        user=request.user,
        defaults={"rating": rating, "comment": comment}
    )

    return redirect(f"/foods/{food.id}/")
