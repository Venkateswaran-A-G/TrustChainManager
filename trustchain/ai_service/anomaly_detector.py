import os
import pickle
import logging
import numpy as np
from sklearn.ensemble import IsolationForest

logger = logging.getLogger(__name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'isolation_forest_model.pkl')


class AnomalyDetector:
    def __init__(self):
        self.model = None
        self.load_or_train()

    def load_or_train(self):
        if os.path.exists(MODEL_PATH):
            try:
                with open(MODEL_PATH, 'rb') as f:
                    self.model = pickle.load(f)
                logger.info('Loaded existing Isolation Forest model.')
                return
            except Exception as e:
                logger.warning(f'Could not load model: {e}. Training new one.')

        self.model = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_estimators=100,
        )

        synthetic_data = np.random.default_rng(42).normal(loc=[5000, 12, 500000, 500000, 500], scale=[3000, 6, 300000, 300000, 300], size=(200, 5))
        self.model.fit(synthetic_data)
        self._save_model()
        logger.info('Trained new Isolation Forest model on synthetic data.')

    def _save_model(self):
        try:
            with open(MODEL_PATH, 'wb') as f:
                pickle.dump(self.model, f)
        except Exception as e:
            logger.error(f'Failed to save model: {e}')

    def extract_features(self, transaction_data):
        features = []

        features.append(float(transaction_data.get('amount', 0)))

        from datetime import datetime
        hour = datetime.now().hour
        features.append(hour)

        aadhaar_hash = transaction_data.get('aadhaar_hash', '0' * 8)
        try:
            features.append(int(aadhaar_hash[:8], 16) % 1000000)
        except ValueError:
            features.append(0)

        bank_hash = transaction_data.get('bank_account_hash', '0' * 8)
        try:
            features.append(int(bank_hash[:8], 16) % 1000000)
        except ValueError:
            features.append(0)

        scheme = transaction_data.get('scheme_name', '')
        features.append(abs(hash(scheme)) % 1000)

        return np.array(features).reshape(1, -1)

    def predict_anomaly_score(self, transaction_data):
        features = self.extract_features(transaction_data)
        score = self.model.score_samples(features)[0]
        normalized_score = max(0.0, min(1.0, 0.5 - score))
        return float(normalized_score)

    def train_on_historical_data(self, transactions_queryset):
        feature_matrix = []

        for tx in transactions_queryset:
            tx_data = {
                'amount': float(tx.amount),
                'beneficiary_id': tx.beneficiary_id,
                'aadhaar_hash': tx.aadhaar_hash,
                'bank_account_hash': tx.bank_account_hash,
                'scheme_name': tx.scheme_name,
            }
            features = self.extract_features(tx_data).flatten()
            feature_matrix.append(features)

        if feature_matrix:
            X = np.array(feature_matrix)
            self.model.fit(X)
            self._save_model()
            logger.info(f'Model retrained on {len(feature_matrix)} historical transactions.')
            return True

        return False


_detector = None


def get_detector():
    global _detector
    if _detector is None:
        _detector = AnomalyDetector()
    return _detector
