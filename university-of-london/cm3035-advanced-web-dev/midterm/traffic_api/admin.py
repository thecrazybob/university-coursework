from django.contrib import admin
from .models import Location, TrafficReading

@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ('id', 'geohash', 'latitude', 'longitude')
    search_fields = ('geohash',)

@admin.register(TrafficReading)
class TrafficReadingAdmin(admin.ModelAdmin):
    list_display = ('id', 'location', 'date_time', 'average_speed', 'number_of_vehicles')
    list_filter = ('location', 'date_time')
    date_hierarchy = 'date_time'
