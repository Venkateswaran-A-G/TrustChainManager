import logging
from datetime import datetime

logger = logging.getLogger(__name__)


def calculate_risk_score(transaction):
    """
    Calculate comprehensive risk score for a transaction.

    Combines:
    1. AI anomaly detection (60% weight)
    2. Rule-based duplicate detection (30% weight)
    3. Pattern-based heuristics (10% weight)

    Returns: float between 0.0 and 1.0
    """
    from .anomaly_detector import get_detector
    from core.models import Transaction

    risk_components = {}

    # Component 1: AI Anomaly Score (60%)
    try:
        detector = get_detector()
        transaction_data = {
            'amount': float(transaction.amount),
            'beneficiary_id': transaction.beneficiary_id,
            'aadhaar_hash': transaction.aadhaar_hash,
            'bank_account_hash': transaction.bank_account_hash,
            'scheme_name': transaction.scheme_name,
        }
        ai_score = detector.predict_anomaly_score(transaction_data)
        risk_components['ai_anomaly'] = ai_score * 0.6
    except Exception as e:
        logger.warning(f'AI anomaly scoring failed: {e}')
        risk_components['ai_anomaly'] = 0.0

    # Component 2: Duplicate Detection (30%)
    duplicate_score = 0.0

    try:
        aadhaar_count = Transaction.objects.filter(
            aadhaar_hash=transaction.aadhaar_hash,
            scheme_name=transaction.scheme_name,
        ).count()

        if aadhaar_count > 0:
            duplicate_score += 0.5

        beneficiary_count = Transaction.objects.filter(
            beneficiary_id=transaction.beneficiary_id,
        ).exclude(status='REJECTED').count()

        if beneficiary_count > 0:
            duplicate_score += 0.5
    except Exception as e:
        logger.warning(f'Duplicate detection failed: {e}')

    risk_components['duplicate_detection'] = min(duplicate_score, 1.0) * 0.3

    # Component 3: Heuristics (10%)
    heuristic_score = 0.0
    amount = float(transaction.amount)

    if amount > 100000:
        heuristic_score += 0.5
    elif amount < 100:
        heuristic_score += 0.3

    if datetime.now().weekday() >= 5:
        heuristic_score += 0.2

    risk_components['heuristics'] = min(heuristic_score, 1.0) * 0.1

    total_risk = sum(risk_components.values())
    return round(min(total_risk, 1.0), 4)


def get_risk_explanation(transaction):
    """Generate human-readable risk explanation."""
    from core.models import Transaction

    explanations = []

    if transaction.risk_score > 0.75:
        explanations.append('CRITICAL: Very high risk detected')
    elif transaction.risk_score > 0.65:
        explanations.append('HIGH: Transaction flagged for review')

    try:
        if Transaction.objects.filter(aadhaar_hash=transaction.aadhaar_hash).count() > 1:
            explanations.append('Duplicate Aadhaar detected in system')

        if Transaction.objects.filter(beneficiary_id=transaction.beneficiary_id).count() > 1:
            explanations.append('Multiple transactions for same beneficiary')
    except Exception:
        pass

    if float(transaction.amount) > 100000:
        explanations.append('Unusually high transaction amount')

    return explanations if explanations else ['Transaction appears normal']
