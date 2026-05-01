import logging
from django.db import transaction as db_transaction
from .polygon_anchor import get_anchor
from core.models import Transaction

logger = logging.getLogger(__name__)


class BatchProcessor:
    def __init__(self, batch_size=100):
        self.batch_size = batch_size
        self.anchor = get_anchor()

    def process_pending_anchors(self):
        unanchored = Transaction.objects.filter(
            blockchain_anchored=False,
        ).order_by('block_height')[:self.batch_size]

        if not unanchored.exists():
            logger.info('No transactions pending blockchain anchoring.')
            return 0

        unanchored_list = list(unanchored)
        head_transaction = unanchored_list[-1]
        count = len(unanchored_list)

        logger.info(f'Anchoring batch of {count} transactions, head: block #{head_transaction.block_height}')

        tx_hash = self.anchor.anchor_hash(
            head_transaction.ledger_hash,
            head_transaction.block_height,
        )

        if tx_hash:
            with db_transaction.atomic():
                ids = [tx.pk for tx in unanchored_list]
                Transaction.objects.filter(pk__in=ids).update(
                    blockchain_anchored=True,
                    blockchain_tx_hash=tx_hash,
                )
            logger.info(f'Successfully anchored {count} transactions: {tx_hash}')
            return count
        else:
            logger.error('Failed to anchor batch to blockchain.')
            return 0

    def verify_anchored_batch(self, blockchain_tx_hash):
        return self.anchor.verify_anchor(blockchain_tx_hash)


def anchor_pending_transactions():
    processor = BatchProcessor()
    return processor.process_pending_anchors()
