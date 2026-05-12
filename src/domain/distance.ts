import type { CoordinatesSample } from './types'

const EARTH_RADIUS_METERS = 6_371_000
export const MAX_ACCEPTABLE_ACCURACY_METERS = 100

export function haversineDistanceMeters(
  start: Pick<CoordinatesSample, 'latitude' | 'longitude'>,
  end: Pick<CoordinatesSample, 'latitude' | 'longitude'>,
) {
  const latitudeDelta = toRadians(end.latitude - start.latitude)
  const longitudeDelta = toRadians(end.longitude - start.longitude)
  const startLatitude = toRadians(start.latitude)
  const endLatitude = toRadians(end.latitude)

  const a =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2)

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function shouldUseSample(sample: Pick<CoordinatesSample, 'accuracy'>) {
  return sample.accuracy === undefined || sample.accuracy <= MAX_ACCEPTABLE_ACCURACY_METERS
}

function toRadians(value: number) {
  return (value * Math.PI) / 180
}