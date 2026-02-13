from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import (
    Avg, Max, Min, Count, F, FloatField,
    ExpressionWrapper
)
from django.db.models.functions import ExtractHour
from datetime import timedelta
from .models import Location, TrafficReading
from .serializers import (
    LocationSerializer,
    TrafficReadingSerializer,
    TrafficHotspotSerializer,
    PeakHourAnalysisSerializer
)
from django.utils import timezone
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

# Create your views here.

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

# my view for finding traffic hotspots in istanbul
class TrafficHotspotsView(APIView):
    """
    GET: gets the most conjested areas based on cars and speed
    """
    @swagger_auto_schema(
        responses={
            200: openapi.Response(
                description="List of traffic hotspots",
                schema=openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'geohash': openapi.Schema(type=openapi.TYPE_STRING),
                            'latitude': openapi.Schema(type=openapi.TYPE_NUMBER),
                            'longitude': openapi.Schema(type=openapi.TYPE_NUMBER),
                            'average_vehicles': openapi.Schema(type=openapi.TYPE_NUMBER),
                            'peak_hours': openapi.Schema(
                                type=openapi.TYPE_ARRAY,
                                items=openapi.Schema(type=openapi.TYPE_INTEGER)
                            ),
                            'congestion_level': openapi.Schema(
                                type=openapi.TYPE_STRING,
                                enum=['High', 'Medium', 'Low']
                            )
                        }
                    )
                )
            )
        }
    )
    def get(self, request):
        # first lets get the spots with lots of cars
        hotspots = Location.objects.annotate(
            average_vehicles=Avg('readings__number_of_vehicles'),
            average_speed=Avg('readings__average_speed'),
            reading_count=Count('readings')
        ).filter(
            average_vehicles__isnull=False,
            average_speed__isnull=False
        )

        # calculate how bad traffic/congestion is
        hotspots = hotspots.annotate(
            congestion_score=ExpressionWrapper(
                F('average_vehicles') / (F('average_speed') + 1),
                output_field=FloatField()
            )
        ).order_by('-congestion_score')[:10]

        # prepare response
        results = []
        for spot in hotspots:
            # find peak traffic by location
            peak_hours = TrafficReading.objects.filter(
                location=spot
            ).annotate(
                hour=ExtractHour('date_time')
            ).values('hour').annotate(
                avg_vehicles=Avg('number_of_vehicles')
            ).order_by('-avg_vehicles')[:3]

            # find congestion level based on score
            if spot.congestion_score > 2:
                congestion_level = 'High'
            elif spot.congestion_score > 1:
                congestion_level = 'Medium'
            else:
                congestion_level = 'Low'

            results.append({
                'geohash': spot.geohash,
                'latitude': spot.latitude,
                'longitude': spot.longitude,
                'average_vehicles': round(spot.average_vehicles, 2) if spot.average_vehicles else 0,
                'peak_hours': [h['hour'] for h in peak_hours],
                'congestion_level': congestion_level
            })

        serializer = TrafficHotspotSerializer(results, many=True)
        return Response(serializer.data)

class PeakHourAnalysisView(APIView):
    """
    GET: traffic analysis by hour
    """
    @swagger_auto_schema(
        responses={
            200: openapi.Response(
                description="Hourly traffic analysis",
                schema=openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'hour': openapi.Schema(type=openapi.TYPE_INTEGER),
                            'average_vehicles': openapi.Schema(type=openapi.TYPE_NUMBER),
                            'average_speed': openapi.Schema(type=openapi.TYPE_NUMBER),
                            'congestion_score': openapi.Schema(type=openapi.TYPE_NUMBER)
                        }
                    )
                )
            )
        }
    )

    def get(self, request):
        hours_analysis = TrafficReading.objects.annotate(
            hour=ExtractHour('date_time')
        ).values('hour').annotate(
            average_vehicles=Avg('number_of_vehicles'),
            average_speed=Avg('average_speed')
        ).annotate(
            congestion_score=ExpressionWrapper(
                F('average_vehicles') / (F('average_speed') + 1),
                output_field=FloatField()
            )
        ).order_by('hour')

        serializer = PeakHourAnalysisSerializer(hours_analysis, many=True)
        return Response(serializer.data)

class LocationViewSet(viewsets.GenericViewSet):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    pagination_class = StandardResultsSetPagination

    def list(self, request):
        """
        GET: return list of monitored locations
        """
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @swagger_auto_schema(
        responses={
            200: openapi.Response(
                description="Traffic patterns for the location",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'hourly_patterns': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(
                                type=openapi.TYPE_OBJECT,
                                properties={
                                    'hour': openapi.Schema(type=openapi.TYPE_INTEGER),
                                    'avg_vehicles': openapi.Schema(type=openapi.TYPE_NUMBER),
                                    'avg_speed': openapi.Schema(type=openapi.TYPE_NUMBER),
                                    'max_vehicles': openapi.Schema(type=openapi.TYPE_INTEGER),
                                }
                            )
                        ),
                        'overall_stats': openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'total_readings': openapi.Schema(type=openapi.TYPE_INTEGER),
                                'avg_daily_vehicles': openapi.Schema(type=openapi.TYPE_NUMBER),
                                'max_speed_recorded': openapi.Schema(type=openapi.TYPE_INTEGER),
                                'min_speed_recorded': openapi.Schema(type=openapi.TYPE_INTEGER),
                            }
                        )
                    }
                )
            )
        }
    )
    @action(detail=True, methods=['get'])
    def traffic_patterns(self, request, pk=None):
        """
        GET: return detailed trafic data for one spot
        """
        location = self.get_object()

        # get data by hour
        hourly_patterns = TrafficReading.objects.filter(
            location=location
        ).annotate(
            hour=ExtractHour('date_time')
        ).values('hour').annotate(
            avg_vehicles=Avg('number_of_vehicles'),
            avg_speed=Avg('average_speed'),
            max_vehicles=Max('number_of_vehicles')
        ).order_by('hour')

        # do some maths for overall stats
        overall_stats = TrafficReading.objects.filter(
            location=location
        ).aggregate(
            total_readings=Count('id'),
            avg_daily_vehicles=Avg('number_of_vehicles'),
            max_speed_recorded=Max('maximum_speed'),
            min_speed_recorded=Min('minimum_speed')
        )

        return Response({
            'hourly_patterns': hourly_patterns,
            'overall_stats': overall_stats
        })

class TrafficReadingViewSet(viewsets.GenericViewSet):
    queryset = TrafficReading.objects.all()
    serializer_class = TrafficReadingSerializer
    pagination_class = StandardResultsSetPagination

    @swagger_auto_schema(
        request_body=openapi.Schema(
            type=openapi.TYPE_ARRAY,
            items=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                required=['location_id', 'date_time', 'minimum_speed', 'maximum_speed', 'average_speed', 'number_of_vehicles'],
                properties={
                    'location_id': openapi.Schema(
                        type=openapi.TYPE_INTEGER,
                        description='ID of the location',
                        default=5
                    ),
                    'date_time': openapi.Schema(
                        type=openapi.TYPE_STRING,
                        format='date-time',
                        description='Timestamp of the reading (ISO format)'
                    ),
                    'minimum_speed': openapi.Schema(
                        type=openapi.TYPE_INTEGER,
                        description='Minimum speed recorded'
                    ),
                    'maximum_speed': openapi.Schema(
                        type=openapi.TYPE_INTEGER,
                        description='Maximum speed recorded'
                    ),
                    'average_speed': openapi.Schema(
                        type=openapi.TYPE_INTEGER,
                        description='Average speed'
                    ),
                    'number_of_vehicles': openapi.Schema(
                        type=openapi.TYPE_INTEGER,
                        description='Number of vehicles counted'
                    )
                }
            )
        ),
        responses={
            201: TrafficReadingSerializer(many=True),
            400: 'Bad Request'
        },
        operation_description="Bulk create traffic readings. Expects an array of readings."
    )
    @action(detail=False, methods=['post'])
    def bulk_create(self, request):
        """
        POST: bulk create traffic readings
        """
        serializer = self.get_serializer(data=request.data, many=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @swagger_auto_schema(
        manual_parameters=[
            openapi.Parameter(
                name='days',
                in_=openapi.IN_QUERY,
                description="Number of days to analyze",
                type=openapi.TYPE_INTEGER,
                default=365
            )
        ]
    )

    @action(detail=False, methods=['get'])
    def speed_analysis(self, request):
        """
        GET: analyzes speed patterns across all locations
        """
        # how many days to look back
        try:
            days = int(request.query_params.get('days', 365))
        except ValueError:
            return Response(
                {"error": "Invalid 'days' parameter. Must be a positive integer."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if days <= 0:
            return Response(
                {"error": "Days parameter must be greater than 0"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # get the start date with proper timezone
        start_date = timezone.now() - timedelta(days=days)

        analysis = TrafficReading.objects.filter(
            date_time__gte=start_date
        ).values('location__geohash').annotate(
            avg_speed=Avg('average_speed'),
            max_speed=Max('maximum_speed'),
            min_speed=Min('minimum_speed'),
            speed_variance=ExpressionWrapper(
                Max('maximum_speed') - Min('minimum_speed'),
                output_field=FloatField()
            )
        ).order_by('-speed_variance')

        page = self.paginate_queryset(analysis)

        if page is not None:
            return self.get_paginated_response(page)

        return Response(analysis)
