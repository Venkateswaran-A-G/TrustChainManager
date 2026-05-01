from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from .batch_processor import anchor_pending_transactions
from .polygon_anchor import get_anchor
from core.models import Transaction


class AnchorView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        count = anchor_pending_transactions()
        return Response({
            'success': count > 0,
            'transactions_anchored': count,
            'message': f'Anchored {count} transactions to Polygon',
        })


class AnchorStatusView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        total = Transaction.objects.count()
        anchored = Transaction.objects.filter(blockchain_anchored=True).count()
        pending = total - anchored

        anchor = get_anchor()
        balance = anchor.get_balance()

        return Response({
            'total_transactions': total,
            'anchored': anchored,
            'pending': pending,
            'wallet_address': anchor.address,
            'wallet_balance_matic': balance,
            'network': 'Polygon' if anchor.chain_id == 137 else 'Polygon Mumbai Testnet',
        })
