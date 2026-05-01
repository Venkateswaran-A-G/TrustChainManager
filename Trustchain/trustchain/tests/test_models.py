import hashlib
from django.test import TestCase
from django.contrib.auth.models import User
from core.models import Transaction


class TransactionModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='12345')

    def test_transaction_creation(self):
        tx = Transaction.objects.create(
            beneficiary_id='BEN123',
            beneficiary_name='Test User',
            scheme_name='PM-KISAN',
            amount=2000.00,
            transaction_type='DISBURSAL',
            aadhaar_hash=hashlib.sha256(b'123456789012').hexdigest(),
            bank_account_hash=hashlib.sha256(b'1234567890').hexdigest(),
            created_by=self.user,
        )

        self.assertEqual(tx.block_height, 1)
        self.assertIsNotNone(tx.ledger_hash)
        self.assertEqual(len(tx.ledger_hash), 64)
        self.assertTrue(0 <= tx.risk_score <= 1)

    def test_hash_chain_integrity(self):
        tx1 = Transaction.objects.create(
            beneficiary_id='BEN001',
            beneficiary_name='User 1',
            scheme_name='PM-KISAN',
            amount=2000.00,
            transaction_type='DISBURSAL',
            aadhaar_hash=hashlib.sha256(b'111111111111').hexdigest(),
            bank_account_hash=hashlib.sha256(b'1111111111').hexdigest(),
            created_by=self.user,
        )

        tx2 = Transaction.objects.create(
            beneficiary_id='BEN002',
            beneficiary_name='User 2',
            scheme_name='MGNREGA',
            amount=3000.00,
            transaction_type='DISBURSAL',
            aadhaar_hash=hashlib.sha256(b'222222222222').hexdigest(),
            bank_account_hash=hashlib.sha256(b'2222222222').hexdigest(),
            created_by=self.user,
        )

        self.assertEqual(tx2.previous_hash, tx1.ledger_hash)
        self.assertEqual(tx2.block_height, tx1.block_height + 1)

    def test_chain_verification(self):
        for i in range(5):
            Transaction.objects.create(
                beneficiary_id=f'BEN{i:03d}',
                beneficiary_name=f'User {i}',
                scheme_name='PM-KISAN',
                amount=2000.00 + i * 100,
                transaction_type='DISBURSAL',
                aadhaar_hash=hashlib.sha256(f'{i}11111111111'.encode()).hexdigest(),
                bank_account_hash=hashlib.sha256(f'{i}1111111111'.encode()).hexdigest(),
                created_by=self.user,
            )

        is_valid, message = Transaction.verify_full_chain()
        self.assertTrue(is_valid)

    def test_duplicate_aadhaar_increases_risk(self):
        aadhaar = hashlib.sha256(b'999999999999').hexdigest()

        tx1 = Transaction.objects.create(
            beneficiary_id='BEN999',
            beneficiary_name='Original User',
            scheme_name='PM-KISAN',
            amount=2000.00,
            transaction_type='DISBURSAL',
            aadhaar_hash=aadhaar,
            bank_account_hash=hashlib.sha256(b'9999999999').hexdigest(),
            created_by=self.user,
        )

        tx2 = Transaction.objects.create(
            beneficiary_id='BEN998',
            beneficiary_name='Duplicate User',
            scheme_name='PM-KISAN',
            amount=2000.00,
            transaction_type='DISBURSAL',
            aadhaar_hash=aadhaar,
            bank_account_hash=hashlib.sha256(b'8888888888').hexdigest(),
            created_by=self.user,
        )

        self.assertGreater(tx2.risk_score, tx1.risk_score)
