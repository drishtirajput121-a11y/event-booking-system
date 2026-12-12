from django.urls import path

from bookings import views

urlpatterns = [
    path("api/events/<int:event_id>/book", views.book_event),
    path("api/bookings/me", views.my_bookings),
    path("api/bookings/<int:booking_id>/cancel", views.cancel),
]