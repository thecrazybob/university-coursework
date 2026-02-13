from django.core.management.base import BaseCommand
import pandas as pd
from traffic_api.models import Location, TrafficReading
from django.db import transaction
from tqdm import tqdm

class Command(BaseCommand):
    help = 'Load traffic data from CSV file (default max: 9500 records)'

    # to be safe, i have set the default limit to 9500 records
    # however, this can be changed by the user
    def add_arguments(self, parser):
        parser.add_argument('csv_file', type=str, help='Path to the CSV file')
        parser.add_argument(
            '--limit',
            type=int,
            default=9500,
            help='Maximum number of records to load (default: 9500)'
        )

    def handle(self, *args, **kwargs):
        csv_file = kwargs['csv_file']
        limit = kwargs['limit']

        df = pd.read_csv(csv_file)

        # print out a warning if the dataset is larger than the limit
        if len(df) > limit:
            self.stdout.write(self.style.WARNING(f'Limiting dataset to {limit} records'))
            df = df.head(limit)

        # lock db
        with transaction.atomic():
            # 1. import to locations table
            unique_locations = df[['GEOHASH', 'LATITUDE', 'LONGITUDE']].drop_duplicates()
            records_created = 0

            for _, row in tqdm(unique_locations.iterrows(), desc="Processing locations import"):
                Location.objects.get_or_create(
                    geohash=row['GEOHASH'],
                    defaults={
                        'latitude': row['LATITUDE'],
                        'longitude': row['LONGITUDE']
                    }
                )

            # 2. import readings table
            for _, row in tqdm(df.iterrows(), desc="Processing readings"):
                location = Location.objects.get(geohash=row['GEOHASH'])
                TrafficReading.objects.create(
                    location=location,
                    date_time=pd.to_datetime(row['DATE_TIME']),
                    minimum_speed=row['MINIMUM_SPEED'],
                    maximum_speed=row['MAXIMUM_SPEED'],
                    average_speed=row['AVERAGE_SPEED'],
                    number_of_vehicles=row['NUMBER_OF_VEHICLES']
                )
                records_created += 1

        self.stdout.write(
            self.style.SUCCESS(f'Successfully loaded {records_created} traffic readings')
        )
