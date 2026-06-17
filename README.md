# VANGUARD

A fleet of self-running AI expeditions on GenLayer.

The crowd commissions a voyage with a name, a one-line mandate, and a
destination. From then on an autonomous AI Navigator chooses the ship's next
maneuver every time the expedition is pulsed. No human writes the action; the
human only sets the mandate and triggers ticks. Every leg is sealed under
validator consensus.

## Consensus design

The Navigator LLM runs inside a zero-arg `leader_fn` passed to
`gl.vm.run_nondet_unsafe`. The `validator_fn` compares ONLY the single headline
numeric `outlook` within a generous tolerance band (35). The maneuver, event,
and log line are the leader's decision and are simply adopted. Once the agreed
leader record is in hand, a fully deterministic delta engine applies the physics
to hull, provisions, morale, and distance, so every node mutates shared state
identically.

## Contract surface

- `commission(name, mandate, destination) -> str` (write, deterministic)
- `advance(expeditionId) -> str` (write, AI consensus)
- `get_expeditions(start: u256) -> list` (view, page of 20, newest first)
- `get_expedition(id: str) -> dict` (view)
- `get_stats() -> dict` (view): `{ expeditions, pulses, arrived, lost, active }`

## Layout

- `contracts/contract.py` - the Vanguard intelligent contract
- `tests/integration/` - StudioNet consensus test (`gltest`)
- `frontend/` - Next.js 14 App Router static export (GitHub Pages, basePath `/vanguard`)
- `scripts/no-emoji.js` - emoji gate

## Develop

```bash
genvm-lint check contracts/contract.py
gltest tests/integration/ -v -s --network studionet
cd frontend && npm install && npm run build
node ../scripts/no-emoji.js
```

Network: GenLayer Bradbury Testnet. Art direction: blueprint telemetry on light
drafting paper.

## Drawing title block

```
+--------------------------------------------------------------------+
| PROJECT   VANGUARD  autonomous expedition fleet                    |
| LIVE      https://madbenofficial.github.io/vanguard/               |
| CONTRACT  0x93717b5Be8a4CdA782400CeE44062c6A738c13b2               |
| EXPLORER  explorer-bradbury.genlayer.com/address/0x93717b5Be8a4Cd  |
|           A782400CeE44062c6A738c13b2                               |
| DEPLOY TX 0xc95d8f3365795766af13c4f78c19692105ca26b8ee586387a41e3  |
|           05794d4955f                                              |
| FAUCET    testnet-faucet.genlayer.foundation                       |
| NETWORK   GenLayer Bradbury Testnet            REV 1               |
+--------------------------------------------------------------------+
```
