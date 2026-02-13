from django.db import models

# Create your models here.
class Location(models.Model):
    geohash = models.CharField(max_length=6, unique=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)

    class Meta:
        indexes = [models.Index(fields=['geohash'])]

    def __str__(self):
        return f"{self.geohash} ({self.latitude}, {self.longitude})"


class TrafficReading(models.Model):
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='readings')
    date_time = models.DateTimeField()
    minimum_speed = models.IntegerField()
    maximum_speed = models.IntegerField()
    average_speed = models.IntegerField()
    number_of_vehicles = models.IntegerField()

    class Meta:
         ordering = ['-date_time']
         indexes = [
           models.Index(fields=['date_time']),
           models.Index(fields=['location', 'date_time']),
        ]

    def __str__(self):
        return f"{self.location.geohash} - {self.date_time}"
