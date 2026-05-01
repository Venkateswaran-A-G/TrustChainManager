import logging
from .anomaly_detector import get_detector

logger = logging.getLogger(__name__)


def retrain_model():
    """Retrain the anomaly detection model on all historical transactions."""
    from core.models import Transaction

    transactions = Transaction.objects.all()
    count = transactions.count()

    if count == 0:
        logger.info('No transactions available for training.')
        return False

    detector = get_detector()
    success = detector.train_on_historical_data(transactions)

    if success:
        logger.info(f'Successfully retrained model on {count} transactions.')
    else:
        logger.warning('Model retraining failed.')

    return success
