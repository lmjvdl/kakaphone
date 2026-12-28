import base64
from unittest.mock import MagicMock, patch

import pytest

from apps.payments.models import GatewayKind, PaymentGateway
from apps.payments.services.gateways import build_gateway
from apps.payments.services.sadad import SadadGateway, sign
from apps.payments.services.types import GatewayError

HTTP = "apps.payments.services.sadad.httpx.post"
KEY = base64.b64encode(b"0123456789abcdef01234567").decode()


def _reply(body: dict) -> MagicMock:
    reply = MagicMock(text=str(body))
    reply.json.return_value = body
    return reply


@pytest.fixture
def gateway() -> SadadGateway:
    return SadadGateway(PaymentGateway(kind=GatewayKind.SADAD, title="s", merchant_id="M1", terminal_id="T1", terminal_key=KEY))


@pytest.fixture
def payment() -> MagicMock:
    return MagicMock(pk=42, amount=1000, authority="TOK")


def test_sign_is_deterministic_base64_triple_des() -> None:
    first = sign("T1;42;10000", KEY)
    assert first == sign("T1;42;10000", KEY) and len(base64.b64decode(first)) % 8 == 0
    assert first != sign("T1;43;10000", KEY)


def test_sign_rejects_a_bad_key() -> None:
    with pytest.raises(GatewayError):
        sign("x", "not base64!")


def test_factory_builds_the_gateway() -> None:
    assert isinstance(build_gateway(PaymentGateway(kind=GatewayKind.SADAD, title="s")), SadadGateway)


def test_start_sends_rial_amount_and_redirects_with_the_token(gateway, payment) -> None:
    with patch(HTTP, return_value=_reply({"ResCode": 0, "Token": "TOK"})) as post:
        started = gateway.start(payment, "https://shop/cb")
    sent = post.call_args.kwargs["json"]
    assert sent["Amount"] == 10000 and sent["OrderId"] == "42" and sent["TerminalId"] == "T1" and sent["MerchantId"] == "M1"
    assert sent["SignData"] == sign("T1;42;10000", KEY) and sent["ReturnUrl"] == "https://shop/cb"
    assert started.authority == "TOK" and started.redirect_url.endswith("/VPG/Purchase?Token=TOK")


def test_start_failure_raises(gateway, payment) -> None:
    with patch(HTTP, return_value=_reply({"ResCode": 1001, "Description": "bad"})), pytest.raises(GatewayError):
        gateway.start(payment, "https://shop/cb")


def test_verify_success_returns_the_reference(gateway, payment) -> None:
    body = {"ResCode": 0, "OrderId": "42", "Amount": 10000, "RetrivalRefNo": "REF9"}
    with patch(HTTP, return_value=_reply(body)) as post:
        result = gateway.verify(payment, {"token": "TOK", "ResCode": "0", "OrderId": "42"})
    assert result.ok and result.ref_id == "REF9" and post.call_args.kwargs["json"]["SignData"] == sign("TOK", KEY)


@pytest.mark.parametrize("body", [{"ResCode": 0, "OrderId": "43", "Amount": 10000}, {"ResCode": 0, "OrderId": "42", "Amount": 5}, {"ResCode": 101}])
def test_verify_rejects_a_mismatching_or_failed_transaction(gateway, payment, body) -> None:
    with patch(HTTP, return_value=_reply(body)):
        assert not gateway.verify(payment, {"token": "TOK", "ResCode": "0"}).ok


def test_verify_skips_the_bank_when_the_customer_cancelled_or_the_token_differs(gateway, payment) -> None:
    with patch(HTTP) as post:
        assert not gateway.verify(payment, {"token": "TOK", "ResCode": "17"}).ok
        assert not gateway.verify(payment, {"token": "OTHER", "ResCode": "0"}).ok
    post.assert_not_called()


def test_sign_uses_the_first_24_bytes_of_a_longer_terminal_key() -> None:
    long_key = base64.b64encode(b"0123456789abcdef01234567" + b"EXTRA-IGNORED").decode()
    assert sign("T1;42;10000", long_key) == sign("T1;42;10000", KEY)


def test_a_result_code_sent_as_text_is_a_success(gateway, payment) -> None:
    with patch(HTTP, return_value=_reply({"ResCode": "0", "Token": "TOK", "Description": "ok"})):
        assert gateway.start(payment, "https://shop/cb").authority == "TOK"
    with patch(HTTP, return_value=_reply({"ResCode": "0", "OrderId": 42, "Amount": "10000", "RetrivalRefNo": "REF9"})):
        assert gateway.verify(payment, {"token": "TOK", "ResCode": "0"}).ref_id == "REF9"


@pytest.mark.parametrize("body", [{}, {"ResCode": None}, {"ResCode": "1029", "Token": "TOK"}])
def test_start_rejects_anything_but_zero(gateway, payment, body) -> None:
    with patch(HTTP, return_value=_reply(body)), pytest.raises(GatewayError):
        gateway.start(payment, "https://shop/cb")


def test_a_success_without_a_token_names_the_fields_it_got(gateway, payment) -> None:
    with patch(HTTP, return_value=_reply({"ResCode": 0, "Description": "ok"})), pytest.raises(GatewayError, match="Description, ResCode"):
        gateway.start(payment, "https://shop/cb")
