import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import IPAsset


def offset(days):
    return datetime.date.today() + datetime.timedelta(days=days)


DEMO_ASSETS = [
    dict(title='Adaptive Load-Balancing Method for Distributed Caches', type='Patent',
         status='Granted', jurisdiction='United States (USPTO)', application_number='US17/812,004',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2022, 3, 14),
         registration_date=datetime.date(2024, 1, 9), expiry_date=offset(4200),
         description='Covers a method for dynamically redistributing cache load across nodes based on real-time latency signals.'),
    dict(title='FORGE', type='Trademark', status='Registered',
         jurisdiction='United States (USPTO)', application_number='97-655-231',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2021, 6, 1),
         registration_date=datetime.date(2022, 2, 18), expiry_date=offset(45),
         description='Word mark covering software-as-a-service project management tools, class 42.'),
    dict(title='Forge Dashboard UI — Source Code v2', type='Copyright', status='Registered',
         jurisdiction='United States (US Copyright Office)', application_number='TXu 2-345-118',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2023, 11, 2),
         registration_date=datetime.date(2023, 12, 20), expiry_date=offset(9800),
         description='Registered copyright covering the frontend dashboard source code, version 2 release.'),
    dict(title='Ember Glow UI Interaction Pattern', type='Design', status='Pending',
         jurisdiction='European Union (EUIPO)', application_number='EU-DES-004821',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2025, 9, 10),
         registration_date=None, expiry_date=offset(20),
         description='Registered design application covering the 3D tilt and glow micro-interaction used across the product.'),
    dict(title='Proprietary Renewal-Risk Scoring Algorithm', type='Trade Secret', status='Under Review',
         jurisdiction='Internal', application_number='N/A',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2024, 5, 22),
         registration_date=None, expiry_date=None,
         description='Internal algorithm for scoring renewal urgency; protected as a trade secret rather than filed publicly.'),
    dict(title='Real-Time Multi-Tenant Sync Protocol', type='Patent', status='Pending',
         jurisdiction='Japan (JPO)', application_number='JP2025-098234',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2025, 1, 30),
         registration_date=None, expiry_date=offset(85),
         description='Covers a conflict-resolution protocol for real-time data synchronization across tenant workspaces.'),
    dict(title='FORGE (Stylized Logo)', type='Trademark', status='Registered',
         jurisdiction='United Kingdom (UKIPO)', application_number='UK00003876541',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2020, 8, 19),
         registration_date=datetime.date(2021, 1, 11), expiry_date=offset(1500),
         description='Stylized logo mark, class 9 and 42, covering software products and related services.'),
    dict(title='Legacy Task Board Interface', type='Copyright', status='Expired',
         jurisdiction='United States (US Copyright Office)', application_number='TXu 1-908-442',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2018, 4, 4),
         registration_date=datetime.date(2018, 7, 1), expiry_date=offset(-120),
         description='Covers the original v1 task board interface, superseded by the current design.'),
    dict(title='Predictive Deadline Notification Method', type='Patent', status='Abandoned',
         jurisdiction='United States (USPTO)', application_number='US16/220,771',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2019, 2, 11),
         registration_date=None, expiry_date=None,
         description='Application was abandoned in favor of the currently pending sync protocol filing.'),
    dict(title='FORGEPAY', type='Trademark', status='Under Review',
         jurisdiction='United States (USPTO)', application_number='98-102-770',
         owner='Forge Technologies Inc.', filing_date=datetime.date(2026, 4, 1),
         registration_date=None, expiry_date=offset(10),
         description='Word mark filed for an upcoming billing product line, class 36.'),
]


class Command(BaseCommand):
    help = 'Seeds the demo admin user (admin/admin123), a demo regular user (member/member123), and demo IP assets.'

    def handle(self, *args, **options):
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser('admin', 'admin@forge.dev', 'admin123')
            self.stdout.write(self.style.SUCCESS('Created admin user (admin / admin123)'))
        else:
            admin_user = User.objects.get(username='admin')
            self.stdout.write('Admin user already exists, skipping.')

        if not User.objects.filter(username='member').exists():
            member_user = User.objects.create_user('member', 'member@forge.dev', 'member123')
            self.stdout.write(self.style.SUCCESS('Created regular user (member / member123)'))
        else:
            member_user = User.objects.get(username='member')
            self.stdout.write('Regular user already exists, skipping.')

        if not IPAsset.objects.exists():
            for data in DEMO_ASSETS:
                IPAsset.objects.create(owner_user=admin_user, **data)

            # One extra asset uploaded by the regular demo user, so the
            # "users only see their own uploads" rule has something to show.
            IPAsset.objects.create(
                title='Personal Notebook App — UI Sketches',
                type='Copyright', status='Pending',
                jurisdiction='United States (US Copyright Office)', application_number='N/A',
                owner='member', owner_user=member_user,
                filing_date=datetime.date.today(), registration_date=None,
                expiry_date=datetime.date.today() + datetime.timedelta(days=20),
                description='A personal side-project upload, visible only to the member account and to admins.',
                renewal_amount=49.00,
            )
            self.stdout.write(self.style.SUCCESS(f'Seeded {len(DEMO_ASSETS) + 1} demo IP assets'))
        else:
            self.stdout.write('IP assets already exist, skipping.')
