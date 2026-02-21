from django import template

register = template.Library()

@register.filter
def stars(value):
    try:
        value = int(round(float(value)))
    except Exception:
        value = 0
    return "⭐" * value
