import { describe, expect, it } from 'vitest'
import { ASPECT_NAMES, type AspectName, exactAngle } from '../../core/aspects/index.ts'
import { aspectsWithin, DEFAULT_ASPECTS, DEFAULT_ORBS, findAspects } from './aspects.ts'

describe('findAspects', () => {
  it('finds an aspect within its orb, with separation, orb and exact angle', () => {
    const result = findAspects(
      { sun: { longitude: 54.45, longitudeSpeed: 0.97 } },
      { moon: { longitude: 297.42, longitudeSpeed: 13.2 } },
    )
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ between: ['sun', 'moon'], aspect: 'trine', exactAngle: 120 })
    expect(result[0]?.separation).toBeCloseTo(117.03, 10)
    expect(result[0]?.orb).toBeCloseTo(2.97, 10)
  })

  it('measures the separation across 0° Aries', () => {
    const [found] = findAspects({ venus: { longitude: 358 } }, { mars: { longitude: 3 } })
    expect(found).toMatchObject({ aspect: 'conjunction' })
    expect(found?.separation).toBeCloseTo(5, 10)
  })

  it('uses the default orbs, inclusive, for major and minor aspects', () => {
    for (const [aspect, orb] of Object.entries(DEFAULT_ORBS)) {
      const exact = exactAngle(aspect as AspectName)
      const at = (separation: number) =>
        findAspects(
          { sun: { longitude: 0 } },
          { moon: { longitude: separation } },
          { aspects: ASPECT_NAMES },
        )
      expect(at(exact - orb + 0.5)[0]?.aspect, aspect).toBe(aspect)
      expect(at(Math.abs(exact - orb))[0]?.aspect, aspect).toBe(aspect)
      expect(at(exact === 0 ? orb + 0.25 : exact - orb - 0.25), aspect).toEqual([])
    }
  })

  it('takes custom orbs per aspect, keeping the defaults for the rest', () => {
    const points = { sun: { longitude: 0 } }
    expect(findAspects(points, { moon: { longitude: 9.5 } })).toEqual([])
    expect(
      findAspects(points, { moon: { longitude: 9.5 } }, { orbs: { conjunction: 10 } })[0]?.aspect,
    ).toBe('conjunction')
    expect(
      findAspects(points, { moon: { longitude: 96.5 } }, { orbs: { conjunction: 10 } })[0]?.aspect,
    ).toBe('square')
  })

  it('looks only for the aspects asked for', () => {
    const pointsA = { sun: { longitude: 0 } }
    const pointsB = { moon: { longitude: 90 }, mars: { longitude: 180 } }
    expect(findAspects(pointsA, pointsB, { aspects: ['opposition'] }).map((a) => a.aspect)).toEqual(
      ['opposition'],
    )
    expect(findAspects(pointsA, pointsB, { aspects: [] })).toEqual([])
  })

  it('picks the aspect with the smaller orb when wide orbs overlap', () => {
    const [found] = findAspects(
      { sun: { longitude: 0 } },
      { moon: { longitude: 50 } },
      { orbs: { conjunction: 60, sextile: 20 } },
    )
    expect(found?.aspect).toBe('sextile')
  })

  it('tells applying from separating, whichever point moves', () => {
    // Sun at 0°, Moon 5° short of the square at 85°: the Moon moving forward applies.
    const sun = { longitude: 0, longitudeSpeed: 1 }
    expect(findAspects({ sun }, { moon: { longitude: 85, longitudeSpeed: 13 } })[0]?.applying).toBe(
      true,
    )
    expect(findAspects({ sun }, { moon: { longitude: 95, longitudeSpeed: 13 } })[0]?.applying).toBe(
      false,
    )
    // Retrograde past the exact square: moving back towards it applies.
    expect(
      findAspects({ sun }, { mars: { longitude: 92, longitudeSpeed: -0.3 } })[0]?.applying,
    ).toBe(true)
    // The faster point behind closes the gap of a conjunction, from either side of the pair.
    const moon = { longitude: 355, longitudeSpeed: 13 }
    expect(findAspects({ sun }, { moon })[0]?.applying).toBe(true)
    expect(findAspects({ moon }, { sun })[0]?.applying).toBe(true)
    // The same holds on the other side of a square: short of the exact point at 270°.
    expect(
      findAspects({ sun }, { moon: { longitude: 265, longitudeSpeed: 13 } })[0]?.applying,
    ).toBe(true)
  })

  it('treats a point without speed, such as an angle, as stationary', () => {
    const ascendant = { longitude: 100 }
    expect(
      findAspects({ mercury: { longitude: 7, longitudeSpeed: 1.2 } }, { ascendant })[0],
    ).toMatchObject({ aspect: 'square', applying: true })
    expect(
      findAspects({ mercury: { longitude: 13, longitudeSpeed: 1.2 } }, { ascendant })[0],
    ).toMatchObject({ aspect: 'square', applying: false })
    expect(findAspects({ ascendant }, { mediumCoeli: { longitude: 10 } })[0]).toMatchObject({
      aspect: 'square',
      applying: false,
    })
  })

  it('is not applying at the exact aspect', () => {
    const [found] = findAspects(
      { sun: { longitude: 10, longitudeSpeed: 1 } },
      { moon: { longitude: 130, longitudeSpeed: 13 } },
    )
    expect(found).toMatchObject({ aspect: 'trine', orb: 0, applying: false })
  })

  it('pairs every point of A with every point of B, A first, in traditional order', () => {
    const pointsA = { moon: { longitude: 6 }, sun: { longitude: 0 } }
    const pointsB = { ascendant: { longitude: 2 }, sun: { longitude: 1 } }
    expect(findAspects(pointsA, pointsB).map((a) => a.between)).toEqual([
      ['sun', 'sun'],
      ['sun', 'ascendant'],
      ['moon', 'sun'],
      ['moon', 'ascendant'],
    ])
  })

  it('rejects unknown aspects and invalid orbs', () => {
    const points = { sun: { longitude: 0 } }
    // @ts-expect-error: not an aspect name
    expect(() => findAspects(points, points, { aspects: ['septile'] })).toThrow(RangeError)
    // @ts-expect-error: a synonym, not the aspect's id
    expect(() => findAspects(points, points, { aspects: ['sesquiquadrate'] })).toThrow(RangeError)
    expect(() => findAspects(points, points, { orbs: { trine: -1 } })).toThrow(RangeError)
    expect(() => findAspects(points, points, { orbs: { trine: Number.NaN } })).toThrow(RangeError)
  })
})

describe('minor aspects', () => {
  const MINOR = ['semisextile', 'semisquare', 'quintile', 'sesquisquare', 'biquintile', 'quincunx']

  it('are searched only when asked for', () => {
    expect(DEFAULT_ASPECTS).toEqual(['conjunction', 'sextile', 'square', 'trine', 'opposition'])
    expect(ASPECT_NAMES.filter((name) => !DEFAULT_ASPECTS.includes(name))).toEqual(MINOR)
    for (const aspect of ASPECT_NAMES.filter((name) => !DEFAULT_ASPECTS.includes(name))) {
      const pointsB = { moon: { longitude: exactAngle(aspect) } }
      expect(findAspects({ sun: { longitude: 0 } }, pointsB), aspect).toEqual([])
      expect(
        findAspects({ sun: { longitude: 0 } }, pointsB, { aspects: [aspect] })[0]?.aspect,
        aspect,
      ).toBe(aspect)
    }
  })

  it('report their exact angle, separation and orb like the major ones', () => {
    const [found] = findAspects(
      { mercury: { longitude: 10, longitudeSpeed: 1.2 } },
      { saturn: { longitude: 161.5, longitudeSpeed: 0.05 } },
      { aspects: ['quincunx'] },
    )
    expect(found).toMatchObject({
      between: ['mercury', 'saturn'],
      aspect: 'quincunx',
      exactAngle: 150,
    })
    expect(found?.separation).toBeCloseTo(151.5, 10)
    expect(found?.orb).toBeCloseTo(1.5, 10)
    // Mercury, the faster, closes the 151.5° gap towards 150°.
    expect(found?.applying).toBe(true)
  })

  it('take orbs per point', () => {
    const options = { aspects: ['semisquare'] as const, orbs: { semisquare: { sun: 3 } } }
    const sun = { sun: { longitude: 0 } }
    expect(findAspects(sun, { moon: { longitude: 47.5 } }, options)[0]?.aspect).toBe('semisquare')
    expect(
      findAspects({ venus: { longitude: 0 } }, { moon: { longitude: 47.5 } }, options),
    ).toEqual([])
  })

  it('follow the smaller-orb rule when wide orbs overlap with a major aspect', () => {
    const options = { aspects: ASPECT_NAMES, orbs: { sextile: 10, quintile: 10 } }
    const at = (longitude: number) =>
      findAspects({ sun: { longitude: 0 } }, { moon: { longitude } }, options)[0]?.aspect
    expect(at(64)).toBe('sextile')
    expect(at(68)).toBe('quintile')
  })

  it('leave the aspects of a chart unchanged unless asked for', () => {
    const points = {
      sun: { longitude: 10 },
      moon: { longitude: 160 },
      mars: { longitude: 55 },
      ascendant: { longitude: 82 },
    }
    expect(aspectsWithin(points)).toEqual(aspectsWithin(points, { aspects: DEFAULT_ASPECTS }))
    expect(aspectsWithin(points).map((aspect) => aspect.aspect)).toEqual([])
    expect(aspectsWithin(points, { aspects: ASPECT_NAMES }).map((aspect) => aspect.aspect)).toEqual(
      ['quincunx', 'semisquare', 'quintile'],
    )
  })
})

describe('orbs per point', () => {
  // A per-planet table for the major aspects, as an application may pass one.
  const planets = (luminaries: number, personal: number, social: number, outer: number) => ({
    sun: luminaries,
    moon: luminaries,
    mercury: personal,
    venus: personal,
    mars: personal,
    jupiter: social,
    saturn: social,
    uranus: outer,
    neptune: outer,
    pluto: outer,
    ascendant: 0,
    mediumCoeli: 0,
    descendant: 0,
    imumCoeli: 0,
  })
  const PLANET_ORBS = {
    conjunction: planets(9, 7, 9, 5),
    opposition: planets(9, 7, 9, 5),
    square: planets(9, 7, 9, 5),
    trine: planets(9, 7, 9, 5),
    sextile: planets(5, 5, 5, 5),
  }

  it('allows the larger orb of the two points', () => {
    const sun = { sun: { longitude: 110 } }
    const pluto = { pluto: { longitude: 297 } } // 7° from the opposition
    expect(findAspects(sun, pluto, { orbs: PLANET_ORBS })[0]).toMatchObject({
      between: ['sun', 'pluto'],
      aspect: 'opposition',
    })
    // The order of the points does not matter.
    expect(findAspects(pluto, sun, { orbs: PLANET_ORBS })[0]?.aspect).toBe('opposition')
    // Neither point reaches 9.5°.
    expect(findAspects(sun, { pluto: { longitude: 299.5 } }, { orbs: PLANET_ORBS })).toEqual([])
  })

  it('finds no aspect when it is beyond both orbs', () => {
    const orbs = { trine: { mars: 5, saturn: 5 } }
    const mars = { mars: { longitude: 0 } }
    expect(findAspects(mars, { saturn: { longitude: 125.5 } }, { orbs })).toEqual([])
    expect(findAspects(mars, { saturn: { longitude: 125 } }, { orbs })[0]?.aspect).toBe('trine')
  })

  it('gives an angle with orb 0 the orb of the other point', () => {
    const ascendant = { ascendant: { longitude: 0 } }
    const sunTrine = findAspects(ascendant, { sun: { longitude: 128.5 } }, { orbs: PLANET_ORBS })
    expect(sunTrine[0]?.aspect).toBe('trine')
    const plutoTrine = findAspects(
      ascendant,
      { pluto: { longitude: 128.5 } },
      { orbs: PLANET_ORBS },
    )
    expect(plutoTrine).toEqual([])
  })

  it('keeps the default orb for points left out of a map, and for aspects left out', () => {
    const orbs = { square: { sun: 2 } }
    const sun = { sun: { longitude: 0 } }
    // Moon is not in the map: the pair allows max(2, 7).
    expect(findAspects(sun, { moon: { longitude: 96.5 } }, { orbs })[0]?.aspect).toBe('square')
    expect(
      findAspects({ ascendant: { longitude: 0 } }, { moon: { longitude: 97 } }, { orbs })[0],
    ).toMatchObject({ aspect: 'square' })
    // Trine is not in `orbs`: its default orb applies.
    expect(findAspects(sun, { moon: { longitude: 127 } }, { orbs })[0]?.aspect).toBe('trine')
  })

  it('is inclusive at the orb limit', () => {
    const orbs = { sextile: { venus: 3, mars: 4 } }
    const venus = { venus: { longitude: 0 } }
    expect(findAspects(venus, { mars: { longitude: 64 } }, { orbs })[0]?.aspect).toBe('sextile')
    expect(findAspects(venus, { mars: { longitude: 64.01 } }, { orbs })).toEqual([])
  })

  it('gives the same aspects as before when every orb is a number', () => {
    const pointsA = { sun: { longitude: 12, longitudeSpeed: 1 }, moon: { longitude: 200 } }
    const pointsB = { mars: { longitude: 135 }, ascendant: { longitude: 18 } }
    const same = Object.fromEntries(
      Object.entries(DEFAULT_ORBS).map(([aspect, orb]) => [
        aspect,
        Object.fromEntries(['sun', 'moon', 'mars', 'ascendant'].map((point) => [point, orb])),
      ]),
    )
    expect(findAspects(pointsA, pointsB, { orbs: same })).toEqual(findAspects(pointsA, pointsB))
    expect(findAspects(pointsA, pointsB, { orbs: DEFAULT_ORBS })).toEqual(
      findAspects(pointsA, pointsB),
    )
  })

  it('applies to the aspects within one chart', () => {
    // 8.5° from the opposition: beyond the default 8°, within the Sun's 9°.
    const points = { sun: { longitude: 110 }, pluto: { longitude: 298.5 } }
    expect(aspectsWithin(points)).toEqual([])
    expect(aspectsWithin(points, { orbs: PLANET_ORBS })[0]?.aspect).toBe('opposition')
  })

  it('rejects unknown points and invalid orbs in a map', () => {
    const points = { sun: { longitude: 0 } }
    // @ts-expect-error: not a chart point
    expect(() => findAspects(points, points, { orbs: { trine: { chiron: 2 } } })).toThrow(
      /Unknown point in the trine orbs: chiron/,
    )
    expect(() => findAspects(points, points, { orbs: { trine: { sun: -1 } } })).toThrow(RangeError)
    expect(() => findAspects(points, points, { orbs: { trine: { sun: Number.NaN } } })).toThrow(
      RangeError,
    )
    // @ts-expect-error: neither a number nor a map
    expect(() => findAspects(points, points, { orbs: { trine: '5' } })).toThrow(RangeError)
    // @ts-expect-error: neither a number nor a map
    expect(() => findAspects(points, points, { orbs: { trine: null } })).toThrow(RangeError)
  })
})

describe('aspectsWithin', () => {
  const points = {
    ascendant: { longitude: 100 },
    descendant: { longitude: 280 },
    mediumCoeli: { longitude: 10 },
    imumCoeli: { longitude: 190 },
    moon: { longitude: 102, longitudeSpeed: 13 },
    sun: { longitude: 10, longitudeSpeed: 1 },
  }

  it('gives each pair once, in traditional order, never a point with itself', () => {
    expect(aspectsWithin(points).map((a) => [...a.between, a.aspect])).toEqual([
      ['sun', 'moon', 'square'],
      ['sun', 'ascendant', 'square'],
      ['sun', 'mediumCoeli', 'conjunction'],
      ['sun', 'descendant', 'square'],
      ['sun', 'imumCoeli', 'opposition'],
      ['moon', 'ascendant', 'conjunction'],
      ['moon', 'mediumCoeli', 'square'],
      ['moon', 'descendant', 'opposition'],
      ['moon', 'imumCoeli', 'square'],
    ])
  })

  it('skips pairs of two angles', () => {
    expect(
      aspectsWithin(points).some((a) => a.between.every((p) => p !== 'sun' && p !== 'moon')),
    ).toBe(false)
  })

  it('takes the same options as findAspects', () => {
    expect(aspectsWithin(points, { aspects: ['conjunction'] }).map((a) => a.between)).toEqual([
      ['sun', 'mediumCoeli'],
      ['moon', 'ascendant'],
    ])
  })
})
