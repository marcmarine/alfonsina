import { describe, expect, it } from 'vitest'
import { createFakeEngine } from '../../../tests/engine-conformance/fake-engine.ts'
import { fromUTC, type Instant } from '../../core/time/index.ts'
import { calculateChart } from '../chart/index.ts'
import { ANGLES, houseOf as internalHouseOf } from './houses.ts'
import { at, houseOf } from './public.ts'

const engine = createFakeEngine()
await engine.load({
  start: fromUTC('1900-01-01').julianDayTT,
  end: fromUTC('2100-01-01').julianDayTT,
})
const state = engine.state.bind(engine)
const MADRID = { latitude: 40.4168, longitude: -3.7038 }
const SVALBARD = { latitude: 78.22, longitude: 15.65 }
const instant = fromUTC('1990-05-15T12:30:00Z')

describe('houses.at', () => {
  it('gives the same cusps and angles as a chart for the same instant and place', () => {
    for (const system of ['placidus', 'whole-sign'] as const) {
      const chart = calculateChart(state, instant, MADRID, { houseSystem: system })
      const result = at({ instant, location: MADRID, system })
      expect(result.houses).toEqual(chart.houses)
      for (const angle of ANGLES) {
        expect(result.angles[angle]).toBe(chart.points[angle].longitude)
      }
      expect(result.warnings).toEqual([])
    }
  })

  it('uses Placidus when no system is given', () => {
    expect(at({ instant, location: MADRID })).toEqual(
      at({ instant, location: MADRID, system: 'placidus' }),
    )
    expect(at({ instant, location: MADRID }).houses.system).toBe('placidus')
  })

  it('returns plain data that survives JSON', () => {
    const result = at({ instant, location: MADRID })
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('falls back to whole-sign houses with a warning where Placidus is undefined', () => {
    const result = at({ instant, location: SVALBARD })
    expect(result.houses.system).toBe('whole-sign')
    expect(result.warnings.map((warning) => warning.code)).toEqual(['PLACIDUS_UNDEFINED'])
  })

  it('warns when ΔT is extrapolated, before the house warnings', () => {
    const result = at({ instant: fromUTC('2090-05-15T12:30:00Z'), location: SVALBARD })
    expect(result.warnings.map((warning) => warning.code)).toEqual([
      'DELTA_T_EXTRAPOLATED',
      'PLACIDUS_UNDEFINED',
    ])
    expect(result.warnings[0]?.message).toContain('2090-05-15T12:30:00Z')
  })

  it('needs no engine for dates no engine covers', () => {
    const result = at({ instant: fromUTC('1000-01-01T00:00:00Z'), location: MADRID })
    expect(result.houses.cusps).toHaveLength(12)
    expect(result.houses.cusps.every(Number.isFinite)).toBe(true)
  })

  it('throws RangeError for an instant without finite Julian Days', () => {
    const broken = { ...instant, julianDayTT: Number.NaN } as Instant
    expect(() => at({ instant: broken, location: MADRID })).toThrow(RangeError)
    expect(() => at({ instant: undefined as unknown as Instant, location: MADRID })).toThrow(
      RangeError,
    )
  })

  it('throws RangeError for coordinates out of range', () => {
    expect(() => at({ instant, location: { latitude: 91, longitude: 0 } })).toThrow(RangeError)
    expect(() => at({ instant, location: { latitude: 0, longitude: -181 } })).toThrow(RangeError)
    expect(() => at({ instant, location: { latitude: Number.NaN, longitude: 0 } })).toThrow(
      RangeError,
    )
  })

  it('throws RangeError for an unknown house system instead of computing another one', () => {
    // @ts-expect-error: an unknown system, as plain JavaScript could pass it.
    expect(() => at({ instant, location: MADRID, system: 'koch' })).toThrow(
      /Unknown house system: koch/,
    )
  })
})

describe('houses.houseOf', () => {
  const cusps = at({ instant, location: MADRID }).houses.cusps

  it('gives the same house as the internal function', () => {
    for (let longitude = 0; longitude < 360; longitude += 0.5) {
      expect(houseOf(longitude, cusps)).toBe(internalHouseOf(longitude, cusps))
    }
  })

  it('handles the house that crosses 0° Aries', () => {
    const wrapping = [350, 20, 50, 80, 110, 140, 170, 200, 230, 260, 290, 320]
    expect(houseOf(355, wrapping)).toBe(1)
    expect(houseOf(5, wrapping)).toBe(1)
    expect(houseOf(20, wrapping)).toBe(2)
    expect(houseOf(345, wrapping)).toBe(12)
  })

  it('places a point of one chart in the houses of another', () => {
    const natal = at({ instant, location: MADRID })
    const later = at({ instant: fromUTC('2026-12-05T10:00:00Z'), location: MADRID })
    const house = houseOf(later.angles.ascendant, natal.houses.cusps)
    expect(house).toBeGreaterThanOrEqual(1)
    expect(house).toBeLessThanOrEqual(12)
  })

  it('throws RangeError for a non-finite longitude', () => {
    expect(() => houseOf(Number.NaN, cusps)).toThrow(RangeError)
    expect(() => houseOf(Number.POSITIVE_INFINITY, cusps)).toThrow(RangeError)
  })

  it('throws RangeError unless the cusps are twelve finite numbers', () => {
    expect(() => houseOf(10, cusps.slice(0, 11))).toThrow(RangeError)
    expect(() => houseOf(10, [...cusps, 0])).toThrow(RangeError)
    expect(() => houseOf(10, [...cusps.slice(0, 11), Number.NaN])).toThrow(RangeError)
  })
})
