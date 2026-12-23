import random

import pytest

from apps.payments.services.steps import MIN_STEP, next_step, payment_steps

LIMIT = 400_000_000


@pytest.mark.parametrize(("amount", "steps"), [
    (399_999_999, [399_999_999]), (LIMIT, [LIMIT]), (900_000_000, [LIMIT, LIMIT, 100_000_000]), (800_000_000, [LIMIT, LIMIT]),
    (LIMIT + 1, [LIMIT + 1 - MIN_STEP, MIN_STEP]), (0, []),
])
def test_amount_is_split_at_the_limit(amount: int, steps: list[int]) -> None:
    assert payment_steps(amount, LIMIT) == steps


def test_no_limit_means_one_payment() -> None:
    assert next_step(10**12, None) == 10**12


def test_steps_always_add_up_and_are_payable() -> None:
    generator = random.Random(1)
    for _ in range(2_000):
        amount = generator.randint(MIN_STEP, 5 * LIMIT)
        steps = payment_steps(amount, LIMIT)
        assert sum(steps) == amount and all(MIN_STEP <= step <= LIMIT for step in steps)
