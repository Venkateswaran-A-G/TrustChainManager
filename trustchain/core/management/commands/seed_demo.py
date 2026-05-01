"""
Seed realistic demo transactions across major Indian government welfare schemes.
Safe to run multiple times — skips if enough demo data already exists.
"""
import hashlib
import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from django.db import transaction as db_transaction
from core.models import Transaction


def _h(s):
    return hashlib.sha256(s.encode()).hexdigest()


# ── Master beneficiary pool ────────────────────────────────────────────────
BENEFICIARIES = [
    # (uid, name, aadhaar_suffix, bank_suffix)
    ('BEN001', 'Rajesh Kumar',        'A001', 'B001'),
    ('BEN002', 'Sunita Devi',         'A002', 'B002'),
    ('BEN003', 'Mohan Singh',         'A003', 'B003'),
    ('BEN004', 'Priya Sharma',        'A004', 'B004'),
    ('BEN005', 'Arjun Patel',         'A005', 'B005'),
    ('BEN006', 'Kavita Yadav',        'A006', 'B006'),
    ('BEN007', 'Ramesh Verma',        'A007', 'B007'),
    ('BEN008', 'Geeta Kumari',        'A008', 'B008'),
    ('BEN009', 'Suresh Nair',         'A009', 'B009'),
    ('BEN010', 'Anita Gupta',         'A010', 'B010'),
    ('BEN011', 'Vikram Rathore',      'A011', 'B011'),
    ('BEN012', 'Lalita Mishra',       'A012', 'B012'),
    ('BEN013', 'Deepak Joshi',        'A013', 'B013'),
    ('BEN014', 'Rekha Bai',           'A014', 'B014'),
    ('BEN015', 'Santosh Tiwari',      'A015', 'B015'),
    ('BEN016', 'Meera Pandey',        'A016', 'B016'),
    ('BEN017', 'Ravi Shankar',        'A017', 'B017'),
    ('BEN018', 'Usha Rani',           'A018', 'B018'),
    ('BEN019', 'Anil Kumar',          'A019', 'B019'),
    ('BEN020', 'Saroj Devi',          'A020', 'B020'),
    ('BEN021', 'Vijay Prasad',        'A021', 'B021'),
    ('BEN022', 'Champa Bai',          'A022', 'B022'),
    ('BEN023', 'Dinesh Rao',          'A023', 'B023'),
    ('BEN024', 'Pushpa Singh',        'A024', 'B024'),
    ('BEN025', 'Hemant Sahu',         'A025', 'B025'),
    ('BEN026', 'Savitri Devi',        'A026', 'B026'),
    ('BEN027', 'Kamlesh Patel',       'A027', 'B027'),
    ('BEN028', 'Shanti Bai',          'A028', 'B028'),
    ('BEN029', 'Naresh Yadav',        'A029', 'B029'),
    ('BEN030', 'Gita Sharma',         'A030', 'B030'),
    ('BEN031', 'Bharat Lal',          'A031', 'B031'),
    ('BEN032', 'Durga Devi',          'A032', 'B032'),
    ('BEN033', 'Sanjay Gupta',        'A033', 'B033'),
    ('BEN034', 'Kamla Verma',         'A034', 'B034'),
    ('BEN035', 'Prem Chand',          'A035', 'B035'),
    ('BEN036', 'Radha Bai',           'A036', 'B036'),
    ('BEN037', 'Harish Tiwari',       'A037', 'B037'),
    ('BEN038', 'Saraswati Devi',      'A038', 'B038'),
    ('BEN039', 'Mukesh Kumar',        'A039', 'B039'),
    ('BEN040', 'Leela Bai',           'A040', 'B040'),
    # Flagged / suspicious beneficiaries (reuse IDs to trigger duplicate detection)
    ('BEN003', 'Mohan Singh',         'A003', 'B099'),  # diff bank
    ('BEN007', 'R. Verma',            'A007', 'B007'),  # name variation
    ('BEN041', 'Ratan Kumar',         'A041', 'B041'),
    ('BEN042', 'Poonam Sharma',       'A042', 'B042'),
    ('BEN043', 'Sunil Mishra',        'A043', 'B043'),
    ('BEN044', 'Kiran Bai',           'A044', 'B044'),
    ('BEN045', 'Ashok Singh',         'A045', 'B045'),
]

# ── Scheme definitions ──────────────────────────────────────────────────────
SCHEMES = [
    {
        'name': 'PM-KISAN',
        'desc': 'Income support for small & marginal farmers',
        'amounts': [2000, 4000, 6000],
        'normal_risk_range': (0.05, 0.25),
        'weight': 25,
    },
    {
        'name': 'MGNREGA',
        'desc': 'Rural employment guarantee',
        'amounts': [3500, 6000, 9000, 12000, 15000],
        'normal_risk_range': (0.08, 0.30),
        'weight': 20,
    },
    {
        'name': 'PMAY-G',
        'desc': 'Pradhan Mantri Awas Yojana (Gramin)',
        'amounts': [60000, 90000, 120000, 150000, 200000],
        'normal_risk_range': (0.10, 0.35),
        'weight': 12,
    },
    {
        'name': 'NSAP',
        'desc': 'National Social Assistance Programme – old-age pension',
        'amounts': [200, 300, 500, 1000],
        'normal_risk_range': (0.03, 0.18),
        'weight': 10,
    },
    {
        'name': 'PM-SVANidhi',
        'desc': 'Street vendor micro-credit loan',
        'amounts': [10000, 20000, 50000],
        'normal_risk_range': (0.12, 0.40),
        'weight': 8,
    },
    {
        'name': 'PMEGP',
        'desc': 'PM Employment Generation Programme – enterprise subsidy',
        'amounts': [50000, 100000, 250000, 500000],
        'normal_risk_range': (0.20, 0.50),
        'weight': 8,
    },
    {
        'name': 'Kisan Credit Card',
        'desc': 'Short-term crop credit for farmers',
        'amounts': [25000, 50000, 75000, 100000],
        'normal_risk_range': (0.08, 0.28),
        'weight': 7,
    },
    {
        'name': 'Ayushman Bharat',
        'desc': 'Health insurance cover for poor families',
        'amounts': [10000, 25000, 75000, 150000, 500000],
        'normal_risk_range': (0.05, 0.22),
        'weight': 6,
    },
    {
        'name': 'PM-KUSUM',
        'desc': 'Solar pump subsidy for irrigation',
        'amounts': [15000, 30000, 45000],
        'normal_risk_range': (0.10, 0.30),
        'weight': 4,
    },
]

# Suspicious transaction templates (high risk / flagged on purpose)
SUSPICIOUS = [
    {'scheme': 'PM-KISAN',     'amount': 6000,   'duplicate': True},
    {'scheme': 'PM-KISAN',     'amount': 6000,   'duplicate': True},
    {'scheme': 'PMEGP',        'amount': 500000,  'large': True},
    {'scheme': 'PMAY-G',       'amount': 200000,  'duplicate': True},
    {'scheme': 'MGNREGA',      'amount': 15000,   'duplicate': True},
    {'scheme': 'PM-SVANidhi',  'amount': 50000,   'large': True},
    {'scheme': 'Kisan Credit Card', 'amount': 100000, 'large': True},
]


class Command(BaseCommand):
    help = 'Seed realistic demo transactions across Indian government welfare schemes'

    def add_arguments(self, parser):
        parser.add_argument('--count', type=int, default=60,
                            help='Number of normal transactions to create (default: 60)')
        parser.add_argument('--force', action='store_true',
                            help='Re-seed even if demo data already exists')

    def handle(self, *args, **options):
        existing = Transaction.objects.count()
        if existing >= 20 and not options['force']:
            self.stdout.write(self.style.WARNING(
                f'Found {existing} transactions. Use --force to re-seed anyway. Skipping.'
            ))
            return

        admin_user = User.objects.filter(username='admin').first()
        count = options['count']
        created = 0
        to_approve = []

        # ── Normal transactions ────────────────────────────────────────────
        # Weighted scheme selection
        scheme_pool = []
        for s in SCHEMES:
            scheme_pool.extend([s] * s['weight'])

        # Spread transactions over last 30 days
        now = timezone.now()

        self.stdout.write('Creating normal transactions…')
        for i in range(count):
            ben = random.choice(BENEFICIARIES[:40])  # only clean beneficiaries
            scheme = random.choice(scheme_pool)
            amount = random.choice(scheme['amounts'])

            # Add small ±5% variance to amounts
            variance = random.uniform(0.95, 1.05)
            amount = round(amount * variance, 2)

            tx = Transaction(
                beneficiary_id=ben[0],
                beneficiary_name=ben[1],
                scheme_name=scheme['name'],
                amount=amount,
                transaction_type='DISBURSAL',
                aadhaar_hash=_h(f'aadhaar-{ben[2]}-{i}'),
                bank_account_hash=_h(f'bank-{ben[3]}'),
                created_by=admin_user,
            )
            try:
                with db_transaction.atomic():
                    tx.save()
                    # Manually backdate within 30 days
                    offset_minutes = random.randint(0, 43200)  # 0 to 30 days in minutes
                    backdate = now - timedelta(minutes=offset_minutes)
                    Transaction.objects.filter(pk=tx.pk).update(created_at=backdate, updated_at=backdate)

                if tx.status == 'PENDING':
                    to_approve.append(tx.pk)
                created += 1
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'  Skipped tx {i}: {e}'))

        # ── Suspicious / flagged transactions ─────────────────────────────
        self.stdout.write('Creating suspicious transactions…')
        sus_bens = BENEFICIARIES[40:]  # suspicious beneficiaries (duplicates etc.)
        for i, sus in enumerate(SUSPICIOUS):
            ben = sus_bens[i % len(sus_bens)]
            tx = Transaction(
                beneficiary_id=ben[0],
                beneficiary_name=ben[1],
                scheme_name=sus['scheme'],
                amount=sus['amount'],
                transaction_type='DISBURSAL',
                aadhaar_hash=_h(f'aadhaar-{ben[2]}-suspicious-{i}'),
                bank_account_hash=_h(f'bank-{ben[3]}-sus'),
                created_by=admin_user,
            )
            try:
                with db_transaction.atomic():
                    tx.save()
                    offset_minutes = random.randint(0, 14400)  # last 10 days
                    backdate = now - timedelta(minutes=offset_minutes)
                    Transaction.objects.filter(pk=tx.pk).update(created_at=backdate, updated_at=backdate)
                created += 1
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'  Skipped suspicious tx {i}: {e}'))

        # ── Mark non-flagged as APPROVED (80%) or REJECTED (10%) ──────────
        if to_approve:
            n = len(to_approve)
            approved_ids = to_approve[:int(n * 0.88)]
            rejected_ids = to_approve[int(n * 0.88):]
            Transaction.objects.filter(pk__in=approved_ids).update(status='APPROVED')
            Transaction.objects.filter(pk__in=rejected_ids).update(status='REJECTED')

        total = Transaction.objects.count()
        flagged = Transaction.objects.filter(status='FLAGGED').count()
        approved = Transaction.objects.filter(status='APPROVED').count()
        rejected = Transaction.objects.filter(status='REJECTED').count()
        pending = Transaction.objects.filter(status='PENDING').count()

        self.stdout.write(self.style.SUCCESS(
            f'\n✓ Seeded {created} new transactions. Database totals:\n'
            f'  Total:    {total}\n'
            f'  Approved: {approved}\n'
            f'  Flagged:  {flagged}\n'
            f'  Rejected: {rejected}\n'
            f'  Pending:  {pending}\n'
        ))
