"""
URL configuration for istanbul_traffic project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include, re_path
from rest_framework.routers import DefaultRouter
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from traffic_api.views import (
    LocationViewSet,
    TrafficReadingViewSet,
    TrafficHotspotsView,
    PeakHourAnalysisView
)

# Create Schema View for Swagger
schema_view = get_schema_view(
    openapi.Info(
        title="Istanbul Traffic API",
        default_version='v1',
        license=openapi.License(name="BSD License"),
        description="""
            ## System Requirements
            - Python 3.11+
            - Django 5.1.4
            - SQLite3

            ## Technical Stack & Dependencies
            - Django REST Framework 3.15.2
            - drf-yasg 1.21.8
            - pandas 2.2.3
            - tqdm 4.67.1
            - numpy 2.2.1
            - Faker 33.1.0
            - factory_boy 3.3.1
            - gunicorn 21.2.0
            - whitenoise 6.8.2

            ## Authentication
            - Admin Interface: [/admin](/admin)
            - Username: admin
            - Password: [Please refer to the report]
        """,
    ),
    public=True,
    url=f"https://istanbul-traffic.azurewebsites.net",
    permission_classes=(permissions.AllowAny,),
)

# Router configuration
router = DefaultRouter()
router.register(r'locations', LocationViewSet, basename='location')
router.register(r'readings', TrafficReadingViewSet, basename='reading')

urlpatterns = [
    path('admin/', admin.site.urls),

    # API endpoints
    path('api/', include(router.urls)),
    path('api/traffic/hotspots/', TrafficHotspotsView.as_view(), name='traffic-hotspots'),
    path('api/traffic/peak-hours/', PeakHourAnalysisView.as_view(), name='peak-hours'),

    # Swagger URLs
    re_path(r'^swagger(?P<format>\.json|\.yaml)$', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]
