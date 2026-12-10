/**
 * OSHA safety calculations, as pure functions.
 *
 * Live calculators with the same maths: https://dailysafetymoment.com/tools
 *
 * Every function throws on nonsense input rather than returning NaN. A rate
 * that silently prints NaN is worse than an error, because it looks like data.
 */

const HOURS_BASE = 200000;

/** Guard a count or hours value. */
function positive(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new TypeError(`${name} must be a positive finite number, got ${value}`);
  }
  return value;
}

function nonNegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative finite number, got ${value}`);
  }
  return value;
}

/**
 * Total Recordable Incident Rate.
 *
 * (recordable cases x 200,000) / hours worked. The 200,000 base is 100 workers
 * at 40 hours for 50 weeks, which is the OSHA/BLS annualisation constant.
 *
 * @param {number} recordableCases cases entered on the OSHA 300 log
 * @param {number} hoursWorked total hours worked in the period
 * @returns {number} cases per 100 full-time equivalent workers
 */
export function trir(recordableCases, hoursWorked) {
  nonNegative(recordableCases, 'recordableCases');
  positive(hoursWorked, 'hoursWorked');
  return (recordableCases * HOURS_BASE) / hoursWorked;
}

/**
 * DART rate: cases with days away, restricted duty, or job transfer.
 *
 * Same formula as TRIR with the narrower case count. DART is always the smaller
 * number because it excludes cases that needed treatment but no lost time.
 *
 * @param {number} dartCases days away, restricted, or transferred cases
 * @param {number} hoursWorked total hours worked in the period
 * @returns {number} cases per 100 full-time equivalent workers
 */
export function dartRate(dartCases, hoursWorked) {
  nonNegative(dartCases, 'dartCases');
  positive(hoursWorked, 'hoursWorked');
  return (dartCases * HOURS_BASE) / hoursWorked;
}

/**
 * Ladder setup for the 4-to-1 rule on a non-self-supporting ladder.
 *
 * Base sits one quarter of the working height off the wall. The ladder must
 * extend 3 ft above the landing, so minimum length is height + 3. Not valid for
 * self-supporting step ladders, which open to their own angle.
 *
 * @param {number} heightFeet vertical height from ground to the landing
 * @returns {{baseFeet: number, minLengthFeet: number, maxWorkingHeightFeet: number, angleFromHorizontal: number}}
 */
export function ladderSetup(heightFeet) {
  positive(heightFeet, 'heightFeet');
  const baseFeet = heightFeet / 4;
  // atan(1/4) is the 4:1 lean; report the angle from horizontal, which is what
  // a person checks with an angle finder.
  const angleFromHorizontal = 90 - (Math.atan(1 / 4) * 180) / Math.PI;
  return {
    baseFeet,
    minLengthFeet: heightFeet + 3,
    maxWorkingHeightFeet: heightFeet,
    angleFromHorizontal,
  };
}

/**
 * Allowable exposure time in hours at a steady level, OSHA 1910.95 Table G-16.
 *
 * 8 hours at 90 dBA, halving for every 5 dBA rise.
 */
export function allowableHours(dba) {
  positive(dba, 'dba');
  return 8 / Math.pow(2, (dba - 90) / 5);
}

/**
 * Noise dose from a list of {dba, hours} periods.
 *
 * D = 100 x sum(Ci / Ti). 100 percent is a full day at the permissible limit.
 *
 * @param {Array<{dba: number, hours: number}>} periods
 * @returns {number} dose in percent
 */
export function noiseDose(periods) {
  if (!Array.isArray(periods) || periods.length === 0) {
    throw new TypeError('periods must be a non-empty array');
  }
  let dose = 0;
  for (const { dba, hours } of periods) {
    positive(dba, 'period dba');
    positive(hours, 'period hours');
    dose += (hours / allowableHours(dba)) * 100;
  }
  return dose;
}

/**
 * 8-hour TWA implied by a dose: 16.61 x log10(D / 100) + 90.
 *
 * @param {number} dosePercent dose from noiseDose()
 * @returns {number} dBA 8-hour time-weighted average
 */
export function twaFromDose(dosePercent) {
  positive(dosePercent, 'dosePercent');
  return 16.61 * Math.log10(dosePercent / 100) + 90;
}
