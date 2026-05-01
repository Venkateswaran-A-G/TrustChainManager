import hashlib
from django.test import TestCase
from django.contrib.auth.models import User
from core.models import Transaction
from blockchain.polygon_anchor import PolygonAnchor


class BlockchainTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='bc_test', password='12345')

    def test_anchor_simulation_mode(self):
        """Ensure simulation mode returns a valid-looking hash"""
        anchor = PolygonAnchor()
        tx_hash = anchor.anchor_hash('a' * 64, 1)
        self.assertIsNotNone(tx_hash)
        self.assertTrue(tx_hash.startswith('0x'))

    def test_batch_anchor_marks_transactions(self):
        """After batch anchoring, transactions should be marked as anchored"""
        for i in range(3):
            Transaction.objects.create(
                beneficiary_id=f'BC_BEN{i:03d}',
                beneficiary_name=f'BC User {i}',
                scheme_name='PM-KISAN',
                amount=1000.00 + i * 500,
                transaction_type='DISBURSAL',
                aadhaar_hash=hashlib.sha256(f'bc{i}111111111'.encode()).hexdigest(),
                bank_account_hash=hashlib.sha256(f'bc{i}111111111b'.encode()).hexdigest(),
                created_by=self.user,
            )

        from blockchain.batch_processor import anchor_pending_transactions
        count = anchor_pending_transactions()
        self.assertEqual(count, 3)

        anchored_count = Transaction.objects.filter(blockchain_anchored=True).count()
        self.assertEqual(anchored_count, 3)
