from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

MANEUVERS = ("PRESS_ON", "REROUTE", "FORAGE", "REPAIR", "SHELTER", "SIGNAL")
EVENTS = ("ADVANCE", "STALL", "WINDFALL", "PERIL")
STATUSES = ("OPEN", "ARRIVED", "LOST")


def test_commission_and_advance_consensus():
    factory = get_contract_factory("Vanguard")
    contract = factory.deploy(args=[])  # deployer is the owner

    # Fresh fleet: no expeditions, no pulses.
    stats0 = contract.get_stats(args=[]).call()
    assert int(stats0["expeditions"]) == 0
    assert int(stats0["pulses"]) == 0
    assert int(stats0["arrived"]) == 0
    assert int(stats0["lost"]) == 0
    assert int(stats0["active"]) == 0

    # The crowd commissions a voyage. This path is fully deterministic.
    rc_commission = contract.commission(
        args=[
            "Meridian Drift",
            "Chart the unmapped current and bring every soul home alive.",
            "The Sable Reach",
        ]
    ).transact()
    assert tx_execution_succeeded(rc_commission)

    stats1 = contract.get_stats(args=[]).call()
    assert int(stats1["expeditions"]) == 1
    assert int(stats1["active"]) == 1

    page = contract.get_expeditions(args=[0]).call()
    assert len(page) == 1
    exp = page[0]
    exp_id = exp["id"]
    assert exp["status"] == "OPEN"
    assert int(exp["distance"]) == 100
    assert int(exp["hull"]) == 100
    assert int(exp["provisions"]) == 100
    assert int(exp["morale"]) == 100
    assert int(exp["leg"]) == 0
    assert len(exp["log"]) == 0

    # The AI consensus write: pulse the expedition. The autonomous Navigator
    # chooses the maneuver; validators must agree ONLY on the headline outlook
    # within tolerance. The deterministic engine then applies the leg.
    rc_advance = contract.advance(args=[exp_id]).transact()
    assert tx_execution_succeeded(rc_advance)

    # State must have changed: a pulse recorded, the leg incremented, and a
    # Navigator decision appended to the log.
    stats2 = contract.get_stats(args=[]).call()
    assert int(stats2["pulses"]) == 1

    after = contract.get_expedition(args=[exp_id]).call()
    assert int(after["leg"]) == 1
    assert after["status"] in STATUSES
    assert len(after["log"]) == 1

    entry = after["log"][0]
    assert entry["maneuver"] in MANEUVERS
    assert entry["event"] in EVENTS
    assert 0 <= int(entry["outlook"]) <= 100
    assert len(str(entry["line"])) > 0

    # Every gauge stays within bounds after the deterministic engine runs.
    for gauge in ("distance", "hull", "provisions", "morale"):
        assert 0 <= int(after[gauge]) <= 100

    # The accounting reconciles with the terminal status.
    if after["status"] == "ARRIVED":
        assert int(after["distance"]) == 0
        assert int(stats2["arrived"]) == 1
    elif after["status"] == "LOST":
        assert int(after["hull"]) == 0 or int(after["provisions"]) == 0 or int(after["morale"]) == 0
        assert int(stats2["lost"]) == 1
    else:
        assert int(stats2["active"]) == 1
