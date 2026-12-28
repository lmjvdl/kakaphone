import base64
from collections.abc import Mapping

import httpx
from cryptography.hazmat.decrepit.ciphers.algorithms import TripleDES
from cryptography.hazmat.primitives.ciphers import Cipher, modes
from cryptography.hazmat.primitives.padding import PKCS7
from django.conf import settings
from django.utils import timezone

from apps.common.money import toman_to_rial
from apps.payments.models import Payment, PaymentGateway
from apps.payments.services.types import GatewayError, StartResult, VerifyResult

API = "https://sadad.shaparak.ir/VPG/api/v0"
PURCHASE_URL = "https://sadad.shaparak.ir/VPG/Purchase"
OK_CODE = "0"
TRIPLE_DES_KEY_BYTES = 24


def sign(data: str, terminal_key: str) -> str:
    """Bank Melli SignData: Triple-DES (ECB, PKCS7) of the data under the base64 terminal key, base64-encoded."""
    try:
        # Newer terminal keys decode to more than 24 bytes; like the official sample (PHP OpenSSL des-ede3) only the first 24 are used.
        key = base64.b64decode(terminal_key, validate=True)[:TRIPLE_DES_KEY_BYTES]
        encryptor = Cipher(TripleDES(key), modes.ECB()).encryptor()
    except ValueError as error:
        raise GatewayError("Sadad terminal key is invalid") from error
    padder = PKCS7(TripleDES.block_size).padder()
    padded = padder.update(data.encode()) + padder.finalize()
    return base64.b64encode(encryptor.update(padded) + encryptor.finalize()).decode()


class SadadGateway:
    """Bank Melli Sadad (VPG) REST API. Amounts go over the wire in Rial; the order id is the payment id."""

    def __init__(self, gateway: PaymentGateway) -> None:
        self.gateway = gateway

    def _call(self, path: str, payload: dict[str, object]) -> dict:
        try:
            response = httpx.post(f"{API}/{path}", json=payload, timeout=settings.EXTERNAL_HTTP_TIMEOUT)
            body = response.json()
        except (httpx.HTTPError, ValueError) as error:
            raise GatewayError(str(error)) from error
        if not isinstance(body, dict):
            raise GatewayError(response.text)
        return body

    def start(self, payment: Payment, callback_url: str) -> StartResult:
        terminal_id, key = self.gateway.terminal_id, self.gateway.terminal_key
        amount, order_id = toman_to_rial(payment.amount), str(payment.pk)
        body = self._call("Request/PaymentRequest", {
            "MerchantId": self.gateway.merchant_id, "TerminalId": terminal_id, "Amount": amount, "OrderId": order_id,
            "LocalDateTime": timezone.localtime().strftime("%m/%d/%Y %I:%M:%S %p"), "ReturnUrl": callback_url,
            "SignData": sign(f"{terminal_id};{order_id};{amount}", key),
        })
        if not self._succeeded(body):
            raise GatewayError(f"{body.get('ResCode')}: {body.get('Description')}")
        if not body.get("Token"):
            raise GatewayError(f"Sadad accepted the request without a token (fields: {', '.join(sorted(body))})")
        return StartResult(str(body["Token"]), f"{PURCHASE_URL}?Token={body['Token']}")

    def verify(self, payment: Payment, params: dict[str, str]) -> VerifyResult:
        token = params.get("token") or params.get("Token", "")
        if not self._succeeded(params) or not token or token != payment.authority:
            return VerifyResult(False)
        body = self._call("Advice/Verify", {"Token": token, "SignData": sign(token, self.gateway.terminal_key)})
        if not self._succeeded(body) or not self._matches(payment, body):
            return VerifyResult(False)
        return VerifyResult(True, str(body.get("RetrivalRefNo", "")), "")

    @staticmethod
    def _succeeded(data: Mapping[str, object]) -> bool:
        """Sadad sends `ResCode` as a number or as text, so both forms of 0 mean success."""
        return str(data.get("ResCode")).strip() == OK_CODE

    @staticmethod
    def _matches(payment: Payment, body: dict) -> bool:
        """The verified transaction belongs to this payment and settled the full amount."""
        return str(body.get("OrderId")) == str(payment.pk) and int(body.get("Amount") or 0) == toman_to_rial(payment.amount)
