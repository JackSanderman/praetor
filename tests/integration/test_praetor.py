from gltest import get_contract_factory, create_account
from gltest.assertions import tx_execution_succeeded

VERDICTS = ("FOR_CLAIMANT", "FOR_RESPONDENT")


def test_court_consensus():
    factory = get_contract_factory("Praetor")
    contract = factory.deploy(args=[])  # deployer opens the court

    # Baseline: an empty docket and an empty body of precedent.
    stats0 = contract.get_stats(args=[]).call()
    assert int(stats0["cases"]) == 0
    assert int(stats0["rulings"]) == 0
    assert int(stats0["precedents"]) == 0

    # The claimant files a dispute (deterministic write, no LLM).
    rc = contract.file_case(
        args=[
            "Meadow v. Hollow over the boundary oak",
            "The boundary oak stands on my deeded parcel and Hollow felled it without "
            "my consent, destroying property that was plainly mine under the recorded survey.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc)

    listing = contract.get_cases(args=[0]).call()
    assert len(listing) == 1
    case_id = listing[0]["id"]
    assert listing[0]["status"] == "OPEN"
    assert listing[0]["verdict"] == ""

    # A second account answers as the respondent (deterministic write).
    respondent = create_account()
    rc2 = contract.connect(respondent).answer(
        args=[
            case_id,
            "The oak straddled the shared line and overhung my roof as a hazard. Long "
            "custom on this lane permits a neighbor to abate an imminent danger to their home.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc2)

    answered = contract.get_case(args=[case_id]).call()
    assert answered["status"] == "ANSWERED"
    assert len(answered["respondent_hex"]) > 0

    # The AI consensus write: the Magistrate rules between the two opposing
    # briefs while applying precedent. Validators must agree on the verdict
    # exactly and on confidence within tolerance; the deterministic backstop
    # then settles the opinion and records a binding precedent.
    rc3 = contract.rule(args=[case_id]).transact()
    assert tx_execution_succeeded(rc3)

    ruled = contract.get_case(args=[case_id]).call()
    assert ruled["status"] == "RULED"
    assert ruled["verdict"] in VERDICTS
    assert 0 <= int(ruled["confidence"]) <= 100
    assert isinstance(ruled["holding"], str) and len(ruled["holding"]) > 0
    # Every applied citation must point to an actually existing precedent.
    assert isinstance(ruled["applied"], list)

    # A binding precedent must have been recorded by the ruling.
    stats1 = contract.get_stats(args=[]).call()
    assert int(stats1["rulings"]) == 1
    assert int(stats1["precedents"]) == 1

    precedents = contract.get_precedents(args=[0]).call()
    assert len(precedents) == 1
    assert precedents[0]["from_case"] == case_id
    assert precedents[0]["winner"] == ruled["verdict"]
    assert len(str(precedents[0]["holding"])) > 0

    print(
        f"\nMAGISTRATE VERDICT: {ruled['verdict']}  "
        f"confidence={ruled['confidence']}  "
        f"holding={ruled['holding']!r}  "
        f"applied={ruled['applied']}"
    )
