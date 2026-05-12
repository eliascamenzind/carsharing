export type User = {
  id: string
  name: string
}

export type Car = {
  id: string
  name: string
  plateOrLabel?: string
}

export type Journey = {
  id: string
  carId: string
  userId: string
  startTime: string
  endTime?: string
  distanceMeters: number
  points?: number
}

export type Reservation = {
  id: string
  carId: string
  userId: string
  startTime: string
  endTime: string
  note?: string
}

export type CoordinatesSample = {
  latitude: number
  longitude: number
  accuracy?: number
  recordedAt: number
}