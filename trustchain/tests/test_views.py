import hashlib
from django.test import TestCase
from django.contrib.auth.models import User, Group
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from core.models import Transaction


def get_token(user):
    refresh = RefreshToken.for_user(user)
    return str(refresh.access_token)


class TransactionViewTest(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.admin_user = User.objects.create_superuser(
            username='admin_test', password='pass', email='admin@test.com'
        )
        admin_group, _ = Group.objects.get_or_create(name='Admin')
        self.admin_user.groups.add(admin_group)

        self.auditor_user = User.objects.create_user(
            username='auditor_test', password='pass', email='auditor@test.com'
        )
        auditor_group, _ = Group.objects.get_or_create(name='Auditor')
        self.auditor_user.groups.add(auditor_group)

    def test_create_transaction_as_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {get_token(self.admin_user)}')
        data = {
            'beneficiary_id': 'BEN_VIEW_001',
            'beneficiary_name': 'View Test User',
            'scheme_name': 'PM-KISAN',
            'amount': '5000.00',
            'transaction_type': 'DISBURSAL',
            'aadhaar_hash': hashlib.sha256(b'viewtest12345').hexdigest(),
            'bank_account_hash': hashlib.sha256(b'banktest12345').hexdigest(),
        }
        response = self.client.post('/api/transactions/', data, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertIn('ledger_hash', response.data)

    def test_create_transaction_denied_for_auditor(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {get_token(self.auditor_user)}')
        data = {
            'beneficiary_id': 'BEN_VIEW_002',
            'beneficiary_name': 'Test User',
            'scheme_name': 'MGNREGA',
            'amount': '3000.00',
            'transaction_type': 'DISBURSAL',
            'aadhaar_hash': hashlib.sha256(b'auditortest12').hexdigest(),
            'bank_account_hash': hashlib.sha256(b'banktest678').hexdigest(),
        }
        response = self.client.post('/api/transactions/', data, format='json')
        self.assertEqual(response.status_code, 403)

    def test_list_transactions_as_auditor(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {get_token(self.auditor_user)}')
        response = self.client.get('/api/transactions/')
        self.assertEqual(response.status_code, 200)

    def test_chain_stats(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {get_token(self.auditor_user)}')
        response = self.client.get('/api/stats/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('total_transactions', response.data)

    def test_public_transactions(self):
        response = self.client.get('/api/public/transactions/')
        self.assertEqual(response.status_code, 200)
