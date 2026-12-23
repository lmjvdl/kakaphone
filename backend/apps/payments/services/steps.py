"""Splitting a large amount into payments a gateway can carry."""

MIN_STEP = 1_000  # Toman; the smallest payment every gateway accepts


def next_step(remaining: int, limit: int | None) -> int:
    """Toman to ask for now: everything when it fits, else the gateway's limit, never leaving a rest too small to be paid."""
    if limit is None or remaining <= limit:
        return remaining
    return limit if remaining - limit >= MIN_STEP else remaining - MIN_STEP


def payment_steps(remaining: int, limit: int | None) -> list[int]:
    """Every payment still needed, in order; they always add up to `remaining`."""
    steps: list[int] = []
    while remaining > 0:
        step = next_step(remaining, limit)
        steps.append(step)
        remaining -= step
    return steps
