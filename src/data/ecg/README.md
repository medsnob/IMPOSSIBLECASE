# Licensed ECG Strip Fixtures (`src/data/ecg/`)

By default, Issue 001 renders a **synthetic dynamical conceptual schematic** generated deterministically from:
- A clean-room 3-state McSharry–Clifford RK4 ODE model (`src/lib/ecgDynamicalModel.ts`)
- Non-stationary band-limited EMG tremor + baseline wander synthesis for Panel A
- Variable-interval polymorphic fast-rhythm synthesis for Panel B Lead V1

Its caption remains explicitly labeled:
`Conceptual schematic · Not a patient recording · Different recording times`

## Importing an Open-Access / Licensed Strip

If you later choose to swap in a verified, open-access recording (for example, a PhysioNet record exported via `rdsamp -p -c`), use `scripts/import-ecg-strip.mjs`:

```bash
node scripts/import-ecg-strip.mjs \
  --input path/to/exported-strip.csv \
  --out src/data/ecg/example-strip.json \
  --dataset-id physionet-example \
  --record-id rec-001 \
  --lead V5 \
  --fs 500 \
  --gain 1 \
  --units mV \
  --license ODC-BY-1.0
```

### License Gate

`scripts/import-ecg-strip.mjs` and `scripts/generate-ecg-schematic.mjs` enforce an explicit open-redistribution license allowlist (`CC0-1.0`, `CC-BY-4.0`, `CC-BY-3.0`, `ODC-BY-1.0`, `ODbL-1.0`, `MIT`, `BSD-3-Clause`, `Public-Domain`). Credentialed, DUA-restricted, or unlicensed datasets are rejected and must never be downloaded or committed to this repository.
