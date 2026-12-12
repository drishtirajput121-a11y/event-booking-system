from django.conf import settings
from django.db import models


class Booking(models.Model):
    """One user's purchase of tickets for one event."""

    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")
    event = models.ForeignKey("events.Event", on_delete=models.CASCADE, related_name="bookings")
    tickets = models.PositiveIntegerField()
    total_price = models.DecimalField(max_digits=14, decimal_places=2)  # price at booking time x tickets
    booked_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.CONFIRMED)

    class Meta:
        ordering = ["-booked_at", "-id"]
        indexes = [
            models.Index(fields=["user", "-booked_at", "-id"], name="booking_user_recent_idx"),
        ]

    @property
    def can_be_cancelled(self):
        return self.status == self.Status.CONFIRMED and not self.event.has_started

    def __str__(self):
        return f"Booking {self.pk} ({self.status})"