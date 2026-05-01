import hashlib
import json
from decimal import Decimal
from django.db import models
from django.contrib.auth.models import User


def _normalize_amount(amount):
    """Normalize amount to a fixed 2-decimal string for consistent hashing."""
    return f"{Decimal(str(amount)):.2f}"


class Transaction(models.Model):
    TRANSACTION_TYPE_CHOICES = [
        ('DISBURSAL', 'Disbursal'),
        ('REVERSAL', 'Reversal'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('FLAGGED', 'Flagged'),
    ]

    id = models.AutoField(primary_key=True)
    beneficiary_id = models.CharField(max_length=50, db_index=True)
    beneficiary_name = models.CharField(max_length=200)
    scheme_name = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    aadhaar_hash = models.CharField(max_length=64, db_index=True)
    bank_account_hash = models.CharField(max_length=64)
    risk_score = models.FloatField(default=0.0)
    anomaly_flag = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='transactions_created',
    )

    # Hash-chain fields
    ledger_hash = models.CharField(max_length=64, unique=True, editable=False, db_index=True)
    previous_hash = models.CharField(max_length=64, default='0' * 64, editable=False)
    block_height = models.PositiveIntegerField(editable=False, unique=True)
    blockchain_anchored = models.BooleanField(default=False)
    blockchain_tx_hash = models.CharField(max_length=66, null=True, blank=True)

    class Meta:
        ordering = ['-block_height']
        indexes = [
            models.Index(fields=['beneficiary_id']),
            models.Index(fields=['aadhaar_hash']),
            models.Index(fields=['ledger_hash']),
            models.Index(fields=['block_height']),
        ]
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'

    def save(self, *args, **kwargs):
        from ai_service.risk_scorer import calculate_risk_score
        from django.db import transaction as db_transaction
        from decouple import config

        if not self.pk:
            self.risk_score = calculate_risk_score(self)
            threshold = float(config('ANOMALY_THRESHOLD', default=0.65))
            self.anomaly_flag = self.risk_score >= threshold
            if self.anomaly_flag:
                self.status = 'FLAGGED'

        with db_transaction.atomic():
            if not self.pk:
                last_transaction = Transaction.objects.select_for_update().order_by('-block_height').first()

                if last_transaction:
                    self.previous_hash = last_transaction.ledger_hash
                    self.block_height = last_transaction.block_height + 1
                else:
                    self.previous_hash = '0' * 64
                    self.block_height = 1

                self.ledger_hash = 'TEMP'
                super().save(*args, **kwargs)

                hash_input = {
                    'id': self.id,
                    'beneficiary_id': self.beneficiary_id,
                    'amount': _normalize_amount(self.amount),
                    'aadhaar_hash': self.aadhaar_hash,
                    'scheme_name': self.scheme_name,
                    'timestamp': self.created_at.isoformat(),
                    'previous_hash': self.previous_hash,
                    'block_height': self.block_height,
                }

                hash_string = json.dumps(hash_input, sort_keys=True)
                self.ledger_hash = hashlib.sha256(hash_string.encode()).hexdigest()
                Transaction.objects.filter(pk=self.pk).update(ledger_hash=self.ledger_hash)
            else:
                super().save(*args, **kwargs)

    def verify_chain_integrity(self):
        hash_input = {
            'id': self.id,
            'beneficiary_id': self.beneficiary_id,
            'amount': _normalize_amount(self.amount),
            'aadhaar_hash': self.aadhaar_hash,
            'scheme_name': self.scheme_name,
            'timestamp': self.created_at.isoformat(),
            'previous_hash': self.previous_hash,
            'block_height': self.block_height,
        }
        calculated_hash = hashlib.sha256(
            json.dumps(hash_input, sort_keys=True).encode()
        ).hexdigest()
        return calculated_hash == self.ledger_hash

    @classmethod
    def verify_full_chain(cls):
        transactions = list(cls.objects.all().order_by('block_height'))
        for i, tx in enumerate(transactions):
            if not tx.verify_chain_integrity():
                return False, f'Chain broken at block {tx.block_height}'
            if i > 0:
                prev_tx = transactions[i - 1]
                if tx.previous_hash != prev_tx.ledger_hash:
                    return False, f'Hash mismatch at block {tx.block_height}'
        return True, 'Chain integrity verified'

    def __str__(self):
        return f'TX#{self.block_height} - {self.beneficiary_id} - ₹{self.amount}'
