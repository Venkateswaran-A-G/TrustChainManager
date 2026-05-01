from django.contrib import admin
from .models import Transaction


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = [
        'block_height',
        'beneficiary_id',
        'scheme_name',
        'amount',
        'status',
        'risk_score',
        'anomaly_flag',
        'blockchain_anchored',
        'created_at',
    ]

    list_filter = [
        'status',
        'anomaly_flag',
        'blockchain_anchored',
        'scheme_name',
        'created_at',
    ]

    search_fields = [
        'beneficiary_id',
        'beneficiary_name',
        'ledger_hash',
        'blockchain_tx_hash',
    ]

    readonly_fields = [
        'ledger_hash',
        'previous_hash',
        'block_height',
        'risk_score',
        'anomaly_flag',
        'created_at',
        'updated_at',
        'blockchain_tx_hash',
    ]

    fieldsets = (
        ('Beneficiary Information', {
            'fields': ('beneficiary_id', 'beneficiary_name', 'aadhaar_hash', 'bank_account_hash'),
        }),
        ('Transaction Details', {
            'fields': ('scheme_name', 'amount', 'transaction_type', 'status'),
        }),
        ('Risk Assessment', {
            'fields': ('risk_score', 'anomaly_flag'),
            'classes': ('collapse',),
        }),
        ('Hash Chain', {
            'fields': ('block_height', 'ledger_hash', 'previous_hash'),
            'classes': ('collapse',),
        }),
        ('Blockchain', {
            'fields': ('blockchain_anchored', 'blockchain_tx_hash'),
            'classes': ('collapse',),
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at', 'created_by'),
        }),
    )

    def has_delete_permission(self, request, obj=None):
        return False
