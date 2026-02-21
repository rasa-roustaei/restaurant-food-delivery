
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_POST
from menu.models import Food
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect
from .models import Order, OrderItem
from restaurants.models import Restaurant
from django.http import HttpResponseForbidden
from django.utils import timezone
from django.db.models import Sum, Count
from menu.forms import FoodForm
from .models import Order, OrderItem



def _get_cart(request):
    # cart structure: {"food_id": quantity}
    return request.session.get("cart", {})

def _save_cart(request, cart):
    request.session["cart"] = cart
    request.session.modified = True

def cart_detail(request):
    cart = _get_cart(request)
    food_ids = [int(fid) for fid in cart.keys()]
    foods = Food.objects.filter(id__in=food_ids)

    items = []
    total = 0
    for f in foods:
        qty = int(cart.get(str(f.id), 0))
        line_total = float(f.price) * qty
        total += line_total
        items.append({"food": f, "qty": qty, "line_total": line_total})

    return render(request, "cart/cart.html", {"items": items, "total": total})

@require_POST
def cart_add(request):
    food_id = request.POST.get("food_id")
    qty = int(request.POST.get("qty", "1"))
    food = get_object_or_404(Food, id=food_id, is_available=True)

    cart = _get_cart(request)
    cart[str(food.id)] = int(cart.get(str(food.id), 0)) + qty
    _save_cart(request, cart)

    return JsonResponse({"ok": True, "cart_count": sum(cart.values())})

@require_POST
def cart_remove(request):
    food_id = request.POST.get("food_id")
    cart = _get_cart(request)
    cart.pop(str(food_id), None)
    _save_cart(request, cart)
    return JsonResponse({"ok": True, "cart_count": sum(cart.values())})



@login_required
def checkout(request):
    cart = request.session.get("cart", {})
    if not cart:
        return redirect("/cart/")

    food_ids = [int(fid) for fid in cart.keys()]
    foods = Food.objects.filter(id__in=food_ids, is_available=True)

    items = []
    total = 0
    restaurant = None

    for f in foods:
        qty = int(cart.get(str(f.id), 0))
        if qty <= 0:
            continue
        if restaurant is None:
            restaurant = f.restaurant
        # ساده‌سازی: فقط از یک رستوران سفارش بگیر (برای MVP)
        if f.restaurant_id != restaurant.id:
            return render(request, "orders/checkout.html", {
                "items": [],
                "total": 0,
                "error": "فعلاً فقط می‌توانی از یک رستوران در هر سفارش خرید کنی."
            })

        line_total = float(f.price) * qty
        total += line_total
        items.append({"food": f, "qty": qty, "line_total": line_total})

    delivery_fee = float(restaurant.delivery_fee) if restaurant else 0
    final_price = total + delivery_fee

    return render(request, "orders/checkout.html", {
        "items": items,
        "total": total,
        "delivery_fee": delivery_fee,
        "final_price": final_price,
        "restaurant": restaurant,
    })

@login_required
def create_order(request):
    if request.method != "POST":
        return redirect("/checkout/")

    cart = request.session.get("cart", {})
    if not cart:
        return redirect("/cart/")

    food_ids = [int(fid) for fid in cart.keys()]
    foods = Food.objects.filter(id__in=food_ids, is_available=True)

    restaurant = None
    total = 0
    order_items = []

    for f in foods:
        qty = int(cart.get(str(f.id), 0))
        if qty <= 0:
            continue
        if restaurant is None:
            restaurant = f.restaurant
        if f.restaurant_id != restaurant.id:
            return redirect("/checkout/")

        line_total = float(f.price) * qty
        total += line_total
        order_items.append((f, qty, float(f.price), line_total))

    delivery_fee = float(restaurant.delivery_fee) if restaurant else 0
    final_price = total + delivery_fee

    order = Order.objects.create(
        user=request.user,
        restaurant=restaurant,
        status="pending",
        total_price=total,
        delivery_fee=delivery_fee,
        final_price=final_price,
    )

    for f, qty, unit_price, line_total in order_items:
        OrderItem.objects.create(
            order=order,
            food=f,
            quantity=qty,
            unit_price=unit_price,
            line_total=line_total,
        )

    # پاک کردن cart
    request.session["cart"] = {}
    request.session.modified = True

    return redirect(f"/orders/{order.id}/")

@login_required
def order_detail(request, pk):
    order = get_object_or_404(Order, pk=pk, user=request.user)
    return render(request, "orders/detail.html", {"order": order})






def _is_manager(user):
    # اگر signals درست باشد، user.profile موجود است
    return hasattr(user, "profile") and user.profile.role == "restaurant_manager"

@login_required
def manager_orders(request):
    if not _is_manager(request.user):
        return HttpResponseForbidden("Forbidden")

    # ساده: اولین رستورانِ متعلق به این مدیر
    restaurant = Restaurant.objects.filter(owner=request.user, is_active=True).first()
    if not restaurant:
        return render(request, "dashboard/orders_list.html", {"restaurant": None, "orders": []})

    orders = Order.objects.filter(restaurant=restaurant).order_by("-created_at")
    return render(request, "dashboard/orders_list.html", {"restaurant": restaurant, "orders": orders})

@login_required
@require_POST
def manager_update_order_status(request, pk):
    if not _is_manager(request.user):
        return HttpResponseForbidden("Forbidden")

    order = get_object_or_404(Order, pk=pk)

    # فقط مدیر همون رستوران اجازه دارد
    if order.restaurant.owner_id != request.user.id:
        return HttpResponseForbidden("Forbidden")

    status = request.POST.get("status", "").strip()
    allowed = {"confirmed", "preparing", "delivering", "delivered", "canceled"}

    if status not in allowed:
        return JsonResponse({"ok": False, "error": "invalid_status"}, status=400)

    order.status = status
    order.save(update_fields=["status"])
    return JsonResponse({"ok": True, "new_status": order.status})


@login_required
@require_POST
def cancel_order(request, pk):
    order = get_object_or_404(Order, pk=pk, user=request.user)

    # قانون ساده: فقط وقتی pending باشد قابل لغو است
    if order.status != "pending":
        return HttpResponseForbidden("این سفارش دیگر قابل لغو نیست.")

    order.status = "canceled"
    order.save(update_fields=["status"])
    return redirect(f"/orders/{order.id}/")

@login_required
def my_orders(request):
    orders = Order.objects.filter(user=request.user).order_by("-created_at")
    return render(request, "orders/my_orders.html", {"orders": orders})



@login_required
def manager_reports(request):
    if not _is_manager(request.user):
        return HttpResponseForbidden("Forbidden")

    restaurant = Restaurant.objects.filter(owner=request.user, is_active=True).first()
    if not restaurant:
        return render(request, "dashboard/reports.html", {
            "restaurant": None,
            "total_orders": 0,
            "today_orders": 0,
            "total_revenue": 0,
            "top_items": [],
            "recent_orders": [],
        })

    # سفارش‌های این رستوران
    qs = Order.objects.filter(restaurant=restaurant)

    # کل سفارش‌ها
    total_orders = qs.count()

    # سفارش‌های امروز
    today = timezone.localdate()
    today_orders = qs.filter(created_at__date=today).count()

    # درآمد: فقط delivered (برای MVP)
    total_revenue = (
        qs.filter(status="delivered")
        .aggregate(s=Sum("final_price"))["s"]
        or 0
    )

    # پرفروش‌ترین غذاها (جمع quantity)
    top_items = (
        OrderItem.objects.filter(order__restaurant=restaurant, order__status="delivered")
        .values("food__name")
        .annotate(total_qty=Sum("quantity"))
        .order_by("-total_qty")[:5]
    )

    # آخرین سفارش‌ها
    recent_orders = qs.order_by("-created_at")[:10]

    return render(request, "dashboard/reports.html", {
        "restaurant": restaurant,
        "total_orders": total_orders,
        "today_orders": today_orders,
        "total_revenue": total_revenue,
        "top_items": top_items,
        "recent_orders": recent_orders,
    })
def _manager_restaurant(user):
    return Restaurant.objects.filter(owner=user, is_active=True).first()


@login_required
def manager_menu(request):
    restaurant = _manager_restaurant(request.user)
    if not restaurant:
        return HttpResponseForbidden("Forbidden")

    foods = Food.objects.filter(restaurant=restaurant)
    return render(request, "dashboard/menu_list.html", {
        "restaurant": restaurant,
        "foods": foods,
    })


@login_required
def manager_menu_new(request):
    restaurant = _manager_restaurant(request.user)
    if not restaurant:
        return HttpResponseForbidden("Forbidden")

    if request.method == "POST":
        form = FoodForm(request.POST, request.FILES)


        if form.is_valid():
            food = form.save(commit=False)
            food.restaurant = restaurant
            food.save()
            return redirect("/dashboard/menu/")
    else:
        form = FoodForm()

    return render(request, "dashboard/menu_form.html", {"form": form})


@login_required
def manager_menu_edit(request, pk):
    restaurant = _manager_restaurant(request.user)
    if not restaurant:
        return HttpResponseForbidden("Forbidden")

    food = get_object_or_404(Food, pk=pk, restaurant=restaurant)

    if request.method == "POST":
        form = FoodForm(request.POST, request.FILES, instance=food)

        if form.is_valid():
            form.save()
            return redirect("/dashboard/menu/")
    else:
        form = FoodForm(instance=food)

    return render(request, "dashboard/menu_form.html", {"form": form})


@login_required
def manager_menu_delete(request, pk):
    restaurant = _manager_restaurant(request.user)
    if not restaurant:
        return HttpResponseForbidden("Forbidden")

    food = get_object_or_404(Food, pk=pk, restaurant=restaurant)
    food.delete()
    return redirect("/dashboard/menu/")



