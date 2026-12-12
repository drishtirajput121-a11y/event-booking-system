from django.urls import path

from events import views

urlpatterns = [
    path("api/events", views.event_collection),
    path("api/events/search", views.event_search),
    path("api/events/<int:event_id>", views.event_detail),
    path("api/events/<int:event_id>/add-seats", views.add_seats),
]