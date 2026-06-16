# Praetor

### Syllabus

Praetor is a court that runs on a blockchain and remembers everything it has
ever decided. Two parties bring a dispute, a claimant and a respondent, each
arguing their side. An AI Magistrate reads both briefs and rules for one of
them, but it does not rule in a vacuum: it reasons from the body of precedent
the court has already built, and the holding it writes becomes precedent itself,
binding on every case that comes after. This is stare decisis, enforced by code.

What makes the verdict trustworthy is that no single machine hands it down. The
ruling is produced inside a GenLayer contract where a quorum of validators each
re-runs the same adjudication, and the court only enters judgment on the verdict
they reach together, the holding matched exactly and the confidence within a
margin.

### Holding

The court does not score a lone submission. It weighs two opposing arguments and
picks a winner. The claimant files, the respondent answers, and only a fully
joined case may be ruled. Every decision then leaves a mark on the law: the
Magistrate cites the prior holdings it applied, and its own one-line holding is
appended to the corpus as a new citable precedent. Over time the court is not a
list of verdicts but a growing, self-referential body of case law.

### The record of procedure

1. `file_case(title, claim)` opens a matter and enters the claimant's brief.
2. `answer(case_id, defense)` enters the respondent's brief and joins the case.
3. `rule(case_id)` summons the Magistrate. It reads both briefs and a digest of
   prior holdings, then returns FOR_CLAIMANT or FOR_RESPONDENT, a confidence, the
   precedents it applied, and a holding. Deterministic code verifies the cited
   precedents are real, enters judgment, and seals the holding into the corpus.

Reading the docket is done through `get_cases`, `get_case`, `get_precedents`, and
`get_stats`. Briefs are length-bounded and treated as untrusted matter; an
argument that tries to instruct the Magistrate rather than persuade it is denied,
not obeyed.

### On the design of the bench

A static React courtroom (Next.js 14, exported to flat files) that reads and
writes Bradbury directly through `genlayer-js`, with no server of its own. The
chamber is rendered as juridical letterpress: warm-ink near-black, lapis-blue
authority, platinum hairlines and a slowly rotating embossed Seal of the Court,
crimson reserved for dissent. Cases are read as typeset opinions in a docket
master-detail, set in Playfair Display over Source Serif. While the validators
deliberate, the bench peeks the Magistrate's draft verdict, labeled as a draft,
then replaces it with the judgment read back from the contract once sealed.

### Convening your own bench

    genvm-lint lint contracts/contract.py --json
    gltest tests/integration/ -v -s --network studionet
    genlayer deploy --contract contracts/contract.py
    cd frontend && npm install && npm run build

No stake, no escrow, no custody. Bringing a case costs only a network fee. Claim
test GEN from the faucet below before you rule.

### Of record

> Live, https://jacksanderman.github.io/praetor/
> Contract, `0xDd7D04dE8Cf3ccfDfE9C485eD46ADE44eDf4Bc0F`
> Explorer, https://explorer-bradbury.genlayer.com/address/0xDd7D04dE8Cf3ccfDfE9C485eD46ADE44eDf4Bc0F
> Judgment entered in transaction, `0x5a53239a25f0c04dc647ac1e872a1b28840a4a8683902dc306dd52eee8e5dda0`
> Faucet, https://testnet-faucet.genlayer.foundation/
> Forum, GenLayer Bradbury Testnet
