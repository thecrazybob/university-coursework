from rest_framework import serializers
from .models import Location, TrafficReading

class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ['id', 'geohash', 'latitude', 'longitude']

class TrafficReadingSerializer(serializers.ModelSerializer):
    location = LocationSerializer(read_only=True)
    location_id = serializers.PrimaryKeyRelatedField(
        queryset=Location.objects.all(),
        source='location',
        write_only=True
    )

    class Meta:
        model = TrafficReading
        fields = ['id', 'location', 'location_id', 'date_time', 'minimum_speed',
                 'maximum_speed', 'average_speed', 'number_of_vehicles']

class TrafficHotspotSerializer(serializers.Serializer):
    geohash = serializers.CharField()
    latitude = serializers.DecimalField(max_digits=9, decimal_places=6)
    longitude = serializers.DecimalField(max_digits=9, decimal_places=6)
    average_vehicles = serializers.IntegerField()
    peak_hours = serializers.ListField(child=serializers.IntegerField())
    congestion_level = serializers.CharField()

class PeakHourAnalysisSerializer(serializers.Serializer):
    hour = serializers.IntegerField()
    average_vehicles = serializers.FloatField()
    average_speed = serializers.FloatField()
    congestion_score = serializers.FloatField()
