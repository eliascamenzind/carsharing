import type { Car, Journey, Reservation, User } from '../domain/types'

export type CarsRepo = {
  list: () => Promise<Car[]>
  getById: (id: string) => Promise<Car | undefined>
  create: (car: Car) => Promise<void>
  update: (car: Car) => Promise<void>
  delete: (id: string) => Promise<void>
}

export type UsersRepo = {
  list: () => Promise<User[]>
  getById: (id: string) => Promise<User | undefined>
  create: (user: User) => Promise<void>
  update: (user: User) => Promise<void>
  delete: (id: string) => Promise<void>
}

export type JourneysRepo = {
  list: () => Promise<Journey[]>
  listByCar: (carId: string) => Promise<Journey[]>
  create: (journey: Journey) => Promise<void>
  update: (journey: Journey) => Promise<void>
  delete: (id: string) => Promise<void>
}

export type ReservationsRepo = {
  list: () => Promise<Reservation[]>
  create: (reservation: Reservation) => Promise<void>
  update: (reservation: Reservation) => Promise<void>
  delete: (id: string) => Promise<void>
  hasConflict: (reservation: Reservation, ignoredReservationId?: string) => Promise<boolean>
}