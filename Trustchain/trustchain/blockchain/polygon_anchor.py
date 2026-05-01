import logging
from decouple import config

logger = logging.getLogger(__name__)


class PolygonAnchor:
    def __init__(self):
        self.rpc_url = config('POLYGON_RPC_URL', default='https://polygon-rpc.com')
        self.chain_id = int(config('POLYGON_CHAIN_ID', default=137))
        self.private_key = config('ANCHOR_WALLET_PRIVATE_KEY', default='')
        self.address = None
        self.w3 = None

        self._connect()

    def _connect(self):
        if not self.private_key or self.private_key in ('your-private-key-here', ''):
            logger.warning('Blockchain anchoring is in simulation mode — no private key configured.')
            self.address = '0x0000000000000000000000000000000000000000'
            return

        try:
            from web3 import Web3
            self.w3 = Web3(Web3.HTTPProvider(self.rpc_url))

            if not self.w3.is_connected():
                logger.error('Failed to connect to Polygon network. Running in simulation mode.')
                self.w3 = None
                self.address = '0x0000000000000000000000000000000000000000'
                return

            self.account = self.w3.eth.account.from_key(self.private_key)
            self.address = self.account.address
            logger.info(f'Polygon Anchor initialized. Address: {self.address}')
        except Exception as e:
            logger.error(f'Polygon connection error: {e}. Running in simulation mode.')
            self.w3 = None
            self.address = '0x0000000000000000000000000000000000000000'

    def anchor_hash(self, ledger_hash, block_height):
        if not self.w3:
            simulated_hash = '0x' + ledger_hash[:64].ljust(64, '0')
            logger.info(f'[SIMULATION] Anchored block #{block_height}: {simulated_hash}')
            return simulated_hash

        try:
            nonce = self.w3.eth.get_transaction_count(self.address)
            data = f'TrustChain:Block#{block_height}:Hash#{ledger_hash}'
            data_hex = '0x' + data.encode().hex()

            transaction = {
                'nonce': nonce,
                'to': self.address,
                'value': 0,
                'gas': 100000,
                'gasPrice': self.w3.eth.gas_price,
                'data': data_hex,
                'chainId': self.chain_id,
            }

            signed_txn = self.w3.eth.account.sign_transaction(transaction, self.private_key)
            tx_hash = self.w3.eth.send_raw_transaction(signed_txn.rawTransaction)
            receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)

            if receipt.status == 1:
                tx_hash_hex = tx_hash.hex()
                logger.info(f'Anchored block #{block_height} to Polygon: {tx_hash_hex}')
                return tx_hash_hex
            else:
                logger.error(f'Transaction failed for block #{block_height}')
                return None
        except Exception as e:
            logger.error(f'Error anchoring to blockchain: {e}')
            return None

    def verify_anchor(self, tx_hash):
        if not self.w3:
            return True  # Simulation: assume verified
        try:
            receipt = self.w3.eth.get_transaction_receipt(tx_hash)
            return receipt.status == 1
        except Exception as e:
            logger.error(f'Error verifying anchor: {e}')
            return False

    def get_balance(self):
        if not self.w3:
            return 0.0
        try:
            balance_wei = self.w3.eth.get_balance(self.address)
            return float(self.w3.from_wei(balance_wei, 'ether'))
        except Exception:
            return 0.0


_anchor = None


def get_anchor():
    global _anchor
    if _anchor is None:
        _anchor = PolygonAnchor()
    return _anchor
