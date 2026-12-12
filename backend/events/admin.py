from django.contrib import admin

from events.models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "venue", "category", "starts_at", "price", "seats_available")
    list_filter = ("category",)
    search_fields = ("code", "name", "venue")
