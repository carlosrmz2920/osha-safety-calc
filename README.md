# osha-safety-calc

OSHA safety calculations as pure functions. Zero dependencies, ESM, no build step.

Rates, ladder setup and noise dose are the three things safety people re-derive badly in
spreadsheets every week. This package gets them right, throws instead of returning `NaN`,
and carries the citation for each formula.

Live calculators with the same maths: **https://dailysafetymoment.com/tools**

## Install

```sh
npm install osha-safety-calc
```

## Usage

```js
import { trir, dartRate, ladderSetup, noiseDose, twaFromDose } from 'osha-safety-calc';

// 3 recordable cases over 75,000 hours
trir(3, 75000);            // 8

// cases with days away, restricted duty or transfer
dartRate(1, 75000);        // 2.67

// non-self-supporting ladder, 20 ft to the landing
ladderSetup(20);
// { baseFeet: 5, minLengthFeet: 23, maxWorkingHeightFeet: 20, angleFromHorizontal: 75.96 }

// 4 h at 90 dBA and 4 h at 95 dBA
const dose = noiseDose([{ dba: 90, hours: 4 }, { dba: 95, hours: 4 }]);  // 150
twaFromDose(dose);         // 93.0
```

## API

| Function | Returns | Basis |
|---|---|---|
| `trir(cases, hours)` | rate per 100 FTE | (cases x 200,000) / hours |
| `dartRate(cases, hours)` | rate per 100 FTE | same, narrower case count |
| `ladderSetup(feet)` | base, min length, angle | 4-to-1 rule |
| `allowableHours(dba)` | hours | 1910.95 Table G-16 |
| `noiseDose(periods)` | percent | D = 100 x sum(C/T) |
| `twaFromDose(percent)` | dBA | 16.61 x log10(D/100) + 90 |

## What these are not

- The 200,000 constant is 100 workers x 40 hours x 50 weeks. It annualises; it does not
  make different-sized employers comparable on its own.
- `ladderSetup` is for non-self-supporting ladders. A step ladder opens to its own angle
  and is not a 4-to-1 ladder.
- Noise functions follow the OSHA 5 dB exchange rate and 90 dBA limit. NIOSH uses 3 dB at
  85 dBA, so a NIOSH-based dose is always higher than the OSHA dose for the same exposure.
- These compute. They do not decide whether a case is recordable, and they are not a
  substitute for a competent person.

## References

- 29 CFR 1904.7, general recording criteria
- 29 CFR 1910.95, occupational noise exposure
- 29 CFR 1926.1053, ladders
- BLS injury rate computation: https://www.bls.gov/iif/overview/compute-nonfatal-incidence-rates.htm

## Test

```sh
npm test
```

## License

MIT
