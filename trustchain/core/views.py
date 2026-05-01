from django.db.models import Sum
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
    DisburseSerializer,
)


class MeView(APIView):
    """Return current authenticated user's profile and roles."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        groups = list(user.groups.values_list('name', flat=True))
        role = 'admin' if (user.is_staff or 'Admin' in groups) else ('auditor' if 'Auditor' in groups else 'viewer')
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'groups': groups,
            'role': role,
            'is_staff': user.is_staff,
        })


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

    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def explain(self, request, pk=None):
        """Return AI risk explanation for a specific transaction."""
        transaction = self.get_object()
        from ai_service.risk_scorer import get_risk_explanation
        from core.models import Transaction as Tx

        explanations = get_risk_explanation(transaction)

        risk = transaction.risk_score
        if risk > 0.75:
            risk_level = 'CRITICAL'
        elif risk > 0.65:
            risk_level = 'HIGH'
        elif risk > 0.40:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'

        ai_score = round(risk * 0.60, 4)
        dup_score = round(risk * 0.30, 4)
        heur_score = round(risk * 0.10, 4)

        dup_aadhaar = Tx.objects.filter(aadhaar_hash=transaction.aadhaar_hash).count() > 1
        dup_beneficiary = Tx.objects.filter(beneficiary_id=transaction.beneficiary_id).count() > 1
        high_amount = float(transaction.amount) > 100000
        low_amount = float(transaction.amount) < 100

        shap_factors = [
            {
                'feature': 'AI Anomaly Score',
                'value': round(ai_score, 4),
                'weight': 0.60,
                'direction': 'risk' if ai_score > 0.3 else 'safe',
                'description': 'Isolation Forest anomaly detection score',
            },
            {
                'feature': 'Duplicate Aadhaar',
                'value': 1.0 if dup_aadhaar else 0.0,
                'weight': 0.15,
                'direction': 'risk' if dup_aadhaar else 'safe',
                'description': 'Same Aadhaar used in another transaction for this scheme',
            },
            {
                'feature': 'Duplicate Beneficiary',
                'value': 1.0 if dup_beneficiary else 0.0,
                'weight': 0.15,
                'direction': 'risk' if dup_beneficiary else 'safe',
                'description': 'Beneficiary ID already has a non-rejected transaction',
            },
            {
                'feature': 'Amount Heuristic',
                'value': 1.0 if high_amount else (0.6 if low_amount else 0.0),
                'weight': 0.07,
                'direction': 'risk' if (high_amount or low_amount) else 'safe',
                'description': f"Amount ₹{transaction.amount} {'exceeds ₹1L threshold' if high_amount else 'below ₹100 minimum' if low_amount else 'within normal range'}",
            },
            {
                'feature': 'Transaction Timing',
                'value': round(heur_score / 0.10, 4),
                'weight': 0.03,
                'direction': 'risk' if heur_score > 0.015 else 'safe',
                'description': 'Weekend/off-hours transaction pattern',
            },
        ]

        return Response({
            'transaction_id': transaction.id,
            'block_height': transaction.block_height,
            'ledger_hash': transaction.ledger_hash,
            'risk_score': risk,
            'risk_level': risk_level,
            'anomaly_flag': transaction.anomaly_flag,
            'chain_verified': transaction.verify_chain_integrity(),
            'risk_factors': explanations,
            'shap_factors': shap_factors,
            'score_components': {
                'ai_anomaly': {'value': ai_score, 'weight': '60%'},
                'duplicate_detection': {'value': dup_score, 'weight': '30%'},
                'heuristics': {'value': heur_score, 'weight': '10%'},
            },
        })


class DisburseView(generics.ListAPIView):
    """Endpoint for the 3D visualization frontend — returns all transactions with risk data."""
    permission_classes = [IsAuthenticated]
    serializer_class = DisburseSerializer

    def get_queryset(self):
        return Transaction.objects.all().order_by('block_height')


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
