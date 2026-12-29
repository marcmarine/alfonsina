// The `houses` namespace of `alfonsina`. Only public functions live here: everything this
// file exports is published.
import { apparentSiderealTime, trueObliquity } from '../../core/earth/index.ts'
import { type DeltaTWarning, deltaTWarnings } from '../../core/time/delta-t.ts'
import type { Instant } from '../../core/time/index.ts'
import { type Coordinates, checkCoordinates } from '../coordinates.ts'
import {
  type Angle,
  angles,
  checkHouseSystem,
  DEFAULT_HOUSE_SYSTEM,
  type HouseSystem,
  type Houses,
  type HousesWarning,
  houseOf as houseOfCusps,
  houses as housesFor,
} from './houses.ts'

/**
 * House cusps and the four angles for an instant and a place, without the bodies of a
 * chart and without an engine. Synchronous.
 *
 * Where Placidus is undefined (beyond the polar circles) the cusps are whole-sign, with a
 * `PLACIDUS_UNDEFINED` warning, and `houses.system` says which system was used.
 *
 * @param input.instant The instant, e.g. `time.fromUTC('2026-12-05T10:00:00Z')` from
 *   `alfonsina/core`.
 * @param input.location Geographic coordinates in degrees.
 * @param input.system House system. Default `'placidus'`.
 * @returns Cusps (ecliptic longitudes in degrees, cusp 1 first), angles (ecliptic
 *   longitudes in degrees) and warnings, as plain data.
 * @throws {RangeError} For an instant without finite Julian Days, coordinates out of range
 *   or an unknown house system.
 */
export function at(input: { instant: Instant; location: Coordinates; system?: HouseSystem }): {
  houses: Houses
  angles: Record<Angle, number>
  warnings: (DeltaTWarning | HousesWarning)[]
} {
  const { instant, location } = input
  if (!Number.isFinite(instant?.julianDayUT) || !Number.isFinite(instant?.julianDayTT)) {
    throw new RangeError(
      'The instant must have finite Julian Days UT and TT; build it with time.fromUTC() or ' +
        'time.fromJulianDayUT() from alfonsina/core.',
    )
  }
  checkCoordinates(location)
  const system = input.system ?? DEFAULT_HOUSE_SYSTEM
  checkHouseSystem(system)

  const siderealTime = apparentSiderealTime(instant, location.longitude)
  const obliquity = trueObliquity(instant.julianDayTT)
  const result = housesFor(system, siderealTime, location.latitude, obliquity)
  return {
    houses: result.houses,
    angles: angles(siderealTime, location.latitude, obliquity),
    warnings: [...deltaTWarnings(instant), ...result.warnings],
  }
}

/**
 * House (1–12) of an ecliptic longitude: the cusp it is at or past and before the next,
 * across the 360° → 0° wrap. Places a point in another chart's houses, e.g. a transiting
 * body in the natal houses.
 *
 * @param longitude Ecliptic longitude in degrees; normalized first.
 * @param cusps The twelve cusps in degrees, cusp 1 first, as `chart.houses.cusps` or
 *   `houses.at(…).houses.cusps` give them.
 * @throws {RangeError} If the longitude is not finite or the cusps are not twelve finite
 *   numbers.
 */
export function houseOf(longitude: number, cusps: readonly number[]): number {
  if (!Number.isFinite(longitude)) {
    throw new RangeError(`Longitude must be a finite number of degrees: ${longitude}`)
  }
  if (!Array.isArray(cusps) || cusps.length !== 12 || !cusps.every(Number.isFinite)) {
    throw new RangeError('Cusps must be twelve finite numbers of degrees, cusp 1 first.')
  }
  return houseOfCusps(longitude, cusps)
}
