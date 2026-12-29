import { describe, expect, it } from 'vitest'
import * as core from './core/index.ts'
import * as contract from './engines/contract/index.ts'
import * as alfonsina from './index.ts'

describe('alfonsina', () => {
  it('exposes the API, the astrology helpers and the error classes', () => {
    expect(Object.keys(alfonsina).sort()).toEqual([
      'ANGLES',
      'ASPECT_NAMES',
      'Alfonsina',
      'BODIES',
      'EngineError',
      'EngineNotReadyError',
      'InvalidDateError',
      'InvalidTimeZoneError',
      'NoSunriseError',
      'OutOfRangeError',
      'UnsupportedBodyError',
      'findAspects',
      'houses',
      'zodiac',
    ])
    expect(Object.keys(alfonsina.houses).sort()).toEqual(['at', 'houseOf'])
    expect(Object.keys(alfonsina.zodiac).sort()).toEqual([
      'signLongitude',
      'signLongitudeParts',
      'signOf',
    ])
    expect(alfonsina.zodiac.signOf(54.45)).toBe('taurus')
  })

  it('exposes houses without a chart or an engine', () => {
    const { houses } = alfonsina.houses.at({
      instant: core.time.fromUTC('1990-05-15T12:30:00Z'),
      location: { latitude: 40.4168, longitude: -3.7038 },
    })
    expect(alfonsina.houses.houseOf(houses.cusps[3] as number, houses.cusps)).toBe(4)
  })

  it('exposes findAspects', () => {
    const aspects = alfonsina.findAspects({ sun: { longitude: 0 } }, { moon: { longitude: 120 } })
    expect(aspects.map((aspect) => aspect.aspect)).toEqual(['trine'])
  })

  it('exposes the same error classes the layers below throw', () => {
    expect(alfonsina.EngineError).toBe(contract.EngineError)
    expect(alfonsina.EngineNotReadyError).toBe(contract.EngineNotReadyError)
    expect(alfonsina.OutOfRangeError).toBe(contract.OutOfRangeError)
    expect(alfonsina.UnsupportedBodyError).toBe(contract.UnsupportedBodyError)
    expect(alfonsina.InvalidDateError).toBe(core.time.InvalidDateError)
    expect(alfonsina.InvalidTimeZoneError).toBe(core.time.InvalidTimeZoneError)
  })
})
