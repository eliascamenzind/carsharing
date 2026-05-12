import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { findReservationConflict } from '../domain/reservation'
import type { Car, Journey, Reservation, User } from '../domain/types'
import type {
  CarsRepo,
  JourneysRepo,
  ReservationsRepo,
  UsersRepo,
} from './repositories'

type AppDatabase = DBSchema & {
  cars: {
    key: string
    value: Car
  }
  users: {
    key: string
    value: User
  }
  journeys: {
    key: string
    value: Journey
  }
  reservations: {
    key: string
    value: Reservation
  }
}

export type AppRepositories = {
  cars: CarsRepo
  users: UsersRepo
  journeys: JourneysRepo
  reservations: ReservationsRepo
}

const DATABASE_NAME = 'friends-carsharing'
const DATABASE_VERSION = 1

let databasePromise: Promise<IDBPDatabase<AppDatabase>> | undefined

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDB<AppDatabase>(DATABASE_NAME, DATABASE_VERSION, {
      upgrade(database) {
        database.createObjectStore('cars', { keyPath: 'id' })
        database.createObjectStore('users', { keyPath: 'id' })
        database.createObjectStore('journeys', { keyPath: 'id' })
        database.createObjectStore('reservations', { keyPath: 'id' })
      },
    })
  }

  return databasePromise
}

export function createAppRepositories(): AppRepositories {
  return {
    cars: createEntityRepo('cars'),
    users: createEntityRepo('users'),
    journeys: {
      async list() {
        const database = await getDatabase()
        return database.getAll('journeys')
      },
      async listByCar(carId) {
        const database = await getDatabase()
        const journeys = await database.getAll('journeys')
        return journeys
          .filter((journey) => journey.carId === carId)
          .sort((left, right) => right.startTime.localeCompare(left.startTime))
      },
      async create(journey) {
        const database = await getDatabase()
        await database.put('journeys', journey)
      },
      async update(journey) {
        const database = await getDatabase()
        await database.put('journeys', journey)
      },
      async delete(id) {
        const database = await getDatabase()
        await database.delete('journeys', id)
      },
    },
    reservations: {
      async list() {
        const database = await getDatabase()
        const reservations = await database.getAll('reservations')
        return reservations.sort((left, right) => left.startTime.localeCompare(right.startTime))
      },
      async create(reservation) {
        const database = await getDatabase()
        await database.put('reservations', reservation)
      },
      async update(reservation) {
        const database = await getDatabase()
        await database.put('reservations', reservation)
      },
      async delete(id) {
        const database = await getDatabase()
        await database.delete('reservations', id)
      },
      async hasConflict(reservation, ignoredReservationId) {
        const database = await getDatabase()
        const reservations = await database.getAll('reservations')
        return Boolean(findReservationConflict(reservations, reservation, ignoredReservationId))
      },
    },
  }
}

export async function seedDemoData(repositories: AppRepositories) {
  const [cars, users] = await Promise.all([repositories.cars.list(), repositories.users.list()])

  if (cars.length === 0) {
    await Promise.all([
      repositories.cars.create({ id: 'car-red', name: 'Red Mini', plateOrLabel: 'ZH-101' }),
      repositories.cars.create({ id: 'car-blue', name: 'Blue Van', plateOrLabel: 'ZH-202' }),
    ])
  }

  if (users.length === 0) {
    await Promise.all([
      repositories.users.create({ id: 'user-elias', name: 'Elias' }),
      repositories.users.create({ id: 'user-noa', name: 'Noa' }),
      repositories.users.create({ id: 'user-sam', name: 'Sam' }),
    ])
  }
}

function createEntityRepo<StoreName extends 'cars' | 'users'>(storeName: StoreName) {
  return {
    async list() {
      const database = await getDatabase()
      return database.getAll(storeName)
    },
    async getById(id: string) {
      const database = await getDatabase()
      return database.get(storeName, id)
    },
    async create(value: AppDatabase[StoreName]['value']) {
      const database = await getDatabase()
      await database.put(storeName, value)
    },
    async update(value: AppDatabase[StoreName]['value']) {
      const database = await getDatabase()
      await database.put(storeName, value)
    },
    async delete(id: string) {
      const database = await getDatabase()
      await database.delete(storeName, id)
    },
  }
}