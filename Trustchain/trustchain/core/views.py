from django.db.models import Sum, Count, Q
from rest_framework import viewsets, generics
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Transaction
from .permissions import IsAdmin, IsAuditor
from .serializers import (
    TransactionSerializer,
    TransactionDetailSerializer,
    TransactionAuditSerializer,
    PublicTransactionSerializer,
)


class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()

    def get_serializer_class(self):
        request = self.request
        if self.action == 'create':
            return TransactionSerializer
        if request and request.user.is_authenticated:
            if request.user.groups.filter(name='Admin').exists() or request.user.is_staff:
                return TransactionAuditSerializer
            if request.user.groups.filter(name='Auditor').exists():
                return TransactionDetailSerializer
        return TransactionDetailSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [IsAdmin()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        if self.action in ['list', 'retrieve']:
            return [IsAuditor()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'], permission_classes=[IsAuditor])
    def verify_chain(self, request):
        is_valid, message = Transaction.verify_full_chain()
        return Response({
            'valid': is_valid,
            'message': message,
            'total_blocks': Transaction.objects.count(),
        })

    @action(detail=True, methods=['get'], permission_classes=[IsAuditor])
    def verify_block(self, request, pk=None):
        transaction = self.get_object()
        is_valid = transaction.verify_chain_integrity()
        return Response({
            'valid': is_valid,
            'block_height': transaction.block_height,
            'ledger_hash': transaction.ledger_hash,
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAuditor])
    def flagged_transactions(self, request):
        flagged = Transaction.objects.filter(anomaly_flag=True)
        serializer = self.get_serializer(flagged, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def approve(self, request, pk=None):
        transaction = self.get_object()
        transaction.status = 'APPROVED'
        transaction.save()
        return Response({'status': 'Transaction approved'})

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def reject(self, request, pk=None):
        transaction = self.get_object()
        transaction.status = 'REJECTED'
        transaction.save()
        return Response({'status': 'Transaction rejected'})


class PublicTransactionView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicTransactionSerializer
    queryset = Transaction.objects.filter(status='APPROVED')


class ChainStatsView(APIView):
    permission_classes = [IsAuditor]

    def get(self, request):
        qs = Transaction.objects.all()
        total = qs.count()
        flagged = qs.filter(anomaly_flag=True).count()
        approved = qs.filter(status='APPROVED').count()
        rejected = qs.filter(status='REJECTED').count()

        latest = qs.order_by('-block_height').first()
        chain_head_hash = latest.ledger_hash if latest else None
        last_anchor = latest.blockchain_tx_hash if latest else None

        total_amount = qs.filter(
            status='APPROVED',
            transaction_type='DISBURSAL',
        ).aggregate(total=Sum('amount'))['total'] or 0

        return Response({
            'total_transactions': total,
            'total_flagged': flagged,
            'total_approved': approved,
            'total_rejected': rejected,
            'chain_head_hash': chain_head_hash,
            'last_blockchain_anchor': last_anchor,
            'total_amount_disbursed': str(total_amount),
        })
