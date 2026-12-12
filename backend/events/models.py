from django.db import models
from django.utils import timezone


class Event(models.Model):
    """A bookable event. The primary key is the event's unique ID."""

    class Category(models.TextChoices):
        CONCERT = "concert", "Concert"
        CONFERENCE = "conference", "Conference"
        SPORTS = "sports", "Sports"
        THEATRE = "theatre", "Theatre"

    code = models.CharField(max_length=30, unique=True)  # DB-level uniqueness guard
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices, db_index=True)
    starts_at = models.DateTimeField(db_index=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    seats_available = models.PositiveIntegerField()

    class Meta:
        ordering = ["starts_at"]

    @property
    def has_started(self):
        return self.starts_at <= timezone.now()

    @property
    def is_sold_out(self):
        return self.seats_available == 0

    def __str__(self):
        return f"{self.code} - {self.name}"