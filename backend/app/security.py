import hmac
import hashlib
import time
import base64
import os
from typing import Dict, Optional

# Secret key for local session encryption
SECRET_KEY = os.getenv("APP_SECRET_KEY", "binance-signal-assistant-local-key-32bytes")

def generate_binance_signature(query_string: str, api_secret: str) -> str:
    """Generate HMAC SHA256 signature required by Binance API for private endpoints."""
    return hmac.new(
        api_secret.encode('utf-8'),
        query_string.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

def timestamp_ms() -> int:
    """Get current timestamp in milliseconds."""
    return int(time.time() * 1000)
