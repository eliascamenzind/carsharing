import { describe, expect, it } from 'vitest'
import { haversineDistanceMeters } from './distance'

describe('haversineDistanceMeters', () => {
  it('returns a stable distance for two known coordinates', () => {
    const distance = haversineDistanceMeters(
      { latitude: 47.3769, longitude: 8.5417 },
      { latitude: 47.3785, longitude: 8.5481 },
    )

    expect(distance).toBeGreaterThan(500)
    expect(distance).toBeLessThan(520)
  })
})