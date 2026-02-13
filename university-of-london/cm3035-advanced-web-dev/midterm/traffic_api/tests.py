from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal
from .models import Location, TrafficReading

class LocationTests(APITestCase):
    def setUp(self):
        # create a test loction obj
        self.location = Location.objects.create(
            geohash='abcd12',
            latitude=Decimal('12.345678'),
            longitude=Decimal('87.654321')
        )

        # create sample reading obj
        self.reading = TrafficReading.objects.create(
            location=self.location,
            date_time=timezone.now(),
            minimum_speed=20,
            maximum_speed=60,
            average_speed=40,
            number_of_vehicles=100
        )

    def test_list_locations(self):
        """Test retrieving list of locations"""
        url = reverse('location-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['geohash'], 'abcd12')

    def test_location_traffic_patterns(self):
        """Test retrieving traffic patterns for a location"""
        url = reverse('location-traffic-patterns', kwargs={'pk': self.location.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('hourly_patterns', response.data)
        self.assertIn('overall_stats', response.data)

class TrafficReadingTests(APITestCase):
    def setUp(self):
        # create test location
        self.location = Location.objects.create(
            geohash='abcd12',
            latitude=Decimal('12.345678'),
            longitude=Decimal('87.654321')
        )

    def test_bulk_create_readings(self):
        """Test creating multiple readings at once"""
        url = reverse('reading-bulk-create')
        data = [{
            'location_id': self.location.id,
            'date_time': timezone.now().isoformat(),
            'minimum_speed': 20,
            'maximum_speed': 60,
            'average_speed': 40,
            'number_of_vehicles': 100
        }]
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(TrafficReading.objects.count(), 1)

    def test_speed_analysis(self):
        """Test speed analysis endpoint"""
        # create some test reading objs
        for i in range(3):
            TrafficReading.objects.create(
                location=self.location,
                date_time=timezone.now() - timedelta(days=i),
                minimum_speed=20,
                maximum_speed=60,
                average_speed=40,
                number_of_vehicles=100
            )

        url = reverse('reading-speed-analysis')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('avg_speed', response.data['results'][0])

class TrafficHotspotsTests(APITestCase):
    def setUp(self):
        # create test locations and reading objs
        self.location = Location.objects.create(
            geohash='abcd12',
            latitude=Decimal('12.345678'),
            longitude=Decimal('87.654321')
        )

        # create multiple reading objs
        for i in range(15):
            TrafficReading.objects.create(
                location=self.location,
                date_time=timezone.now() - timedelta(hours=i),
                minimum_speed=20,
                maximum_speed=60,
                average_speed=40,
                number_of_vehicles=100 + i
            )

    def test_get_hotspots(self):
        """Test getting traffic hotspots"""
        url = reverse('traffic-hotspots')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('congestion_level', response.data[0])
        self.assertIn('peak_hours', response.data[0])

class PeakHourAnalysisTests(APITestCase):
    def setUp(self):
        # create test location
        self.location = Location.objects.create(
            geohash='abcd12',
            latitude=Decimal('12.345678'),
            longitude=Decimal('87.654321')
        )

        # create readings for different hours
        for hour in range(24):
            TrafficReading.objects.create(
                location=self.location,
                date_time=timezone.now().replace(hour=hour),
                minimum_speed=20,
                maximum_speed=60,
                average_speed=40,
                number_of_vehicles=100 + hour
            )

    def test_peak_hour_analysis(self):
        """Test analyzing peak traffic hours"""
        url = reverse('peak-hours')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('hour', response.data[0])
        self.assertIn('average_vehicles', response.data[0])
        self.assertIn('congestion_score', response.data[0])

class ModelTests(TestCase):
    def setUp(self):
        # create test data
        self.location = Location.objects.create(
            geohash='abcd12',
            latitude=Decimal('12.345678'),
            longitude=Decimal('87.654321')
        )
        self.reading = TrafficReading.objects.create(
            location=self.location,
            date_time=timezone.now(),
            minimum_speed=20,
            maximum_speed=60,
            average_speed=40,
            number_of_vehicles=100
        )

    def test_location_str(self):
        """Test location string representation"""
        expected = "abcd12 (12.345678, 87.654321)"
        self.assertEqual(str(self.location), expected)

    def test_traffic_reading_str(self):
        """Test traffic reading string representation"""
        self.assertTrue(str(self.reading).startswith('abcd12 -'))
