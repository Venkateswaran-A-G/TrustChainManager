from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            'id',
            'beneficiary_id',
            'beneficiary_name',
            'scheme_name',
            'amount',
            'transaction_type',
            'aadhaar_hash',
            'bank_account_hash',
            'risk_score',
            'anomaly_flag',
            'status',
            'created_at',
            'ledger_hash',
            'previous_hash',
            'block_height',
        ]
        read_only_fields = ['risk_score', 'anomaly_flag', 'status', 'created_at', 'ledger_hash', 'block_height', 'previous_hash']

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be greater than 0.')
        return value

    def validate_aadhaar_hash(self, value):
        if len(value) != 64:
            raise serializers.ValidationError('Invalid Aadhaar hash format. Must be 64-character SHA-256 hex string.')
        try:
            int(value, 16)
        except ValueError:
            raise serializers.ValidationError('Hash must be hexadecimal.')
        return value.lower()

    def validate_beneficiary_id(self, value):
        if Transaction.objects.filter(beneficiary_id=value).exists():
            raise serializers.ValidationError('A transaction for this beneficiary already exists.')
        return value


class TransactionDetailSerializer(serializers.ModelSerializer):
    chain_verified = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = '__all__'
        read_only_fields = [
            'ledger_hash', 'previous_hash', 'block_height',
            'risk_score', 'anomaly_flag', 'created_at', 'blockchain_tx_hash',
        ]

    def get_chain_verified(self, obj):
        return obj.verify_chain_integrity()


class UserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_staff']


class TransactionAuditSerializer(serializers.ModelSerializer):
    chain_verified = serializers.SerializerMethodField()
    created_by = UserSummarySerializer(read_only=True)

    class Meta:
        model = Transaction
        fields = '__all__'

    def get_chain_verified(self, obj):
        return obj.verify_chain_integrity()


class PublicTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['block_height', 'scheme_name', 'amount', 'status', 'created_at', 'blockchain_anchored']


class DisburseSerializer(serializers.ModelSerializer):
    """Serializer for the frontend dashboard — returns all fields needed for display."""
    class Meta:
        model = Transaction
        fields = [
            'id',
            'beneficiary_id',
            'beneficiary_name',
            'block_height',
            'scheme_name',
            'amount',
            'transaction_type',
            'risk_score',
            'anomaly_flag',
            'status',
            'ledger_hash',
            'previous_hash',
            'blockchain_anchored',
            'blockchain_tx_hash',
            'created_at',
        ]
