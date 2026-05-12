import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../app/useData'
import { SectionCard } from '../components/SectionCard'
import type { Car, Journey, Reservation, User } from '../domain/types'
import { formatDateTime } from '../utils/datetime'

export function HomePage() {
  const { repos, refreshToken } = useData()
  const [cars, setCars] = useState<Car[]>([])
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    void Promise.all([
      repos.cars.list(),
      repos.journeys.list(),
      repos.reservations.list(),
      repos.users.list(),
    ]).then(([loadedCars, loadedJourneys, loadedReservations, loadedUsers]) => {
      setCars(loadedCars)
      setJourneys(loadedJourneys.sort((left, right) => right.startTime.localeCompare(left.startTime)).slice(0, 4))
      setReservations(loadedReservations.slice(0, 4))
      setUsers(loadedUsers)
    })
  }, [refreshToken, repos])

  return (
    <div className="stack">
      <section className="hero-card stack">
        <div className="page-header">
          <div>
            <h2>Quick access for shared trips</h2>
            <p>
              Use the car links below as the MVP stand-in for QR or NFC deep links. Each car opens
              straight into journey tracking.
            </p>
          </div>
        </div>
        <div className="hero-stats">
          <span className="stat-pill">{cars.length} cars</span>
          <span className="stat-pill">{users.length} friends</span>
          <span className="stat-pill">{journeys.length} recent journeys</span>
          <span className="stat-pill">{reservations.length} upcoming reservations</span>
        </div>
      </section>

      <div className="grid two">
        <SectionCard
          title="Car quick links"
          description="Share these links or turn them into QR codes later."
        >
          <div className="grid">
            {cars.map((car) => (
              <Link className="car-link" key={car.id} to={`/car/${car.id}`}>
                <strong>{car.name}</strong>
                <span className="muted">{car.plateOrLabel ?? 'No label yet'}</span>
                <span className="tag">Open /car/{car.id}</span>
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Recent journeys" description="The latest finished or in-progress trips.">
          <ul className="plain-list">
            {journeys.length === 0 ? <li className="muted">No journeys logged yet.</li> : null}
            {journeys.map((journey) => (
              <li className="record-item" key={journey.id}>
                <strong>{getNameById(cars, journey.carId)}</strong>
                <div className="subtle">{getNameById(users, journey.userId)}</div>
                <div className="subtle">Started {formatDateTime(journey.startTime)}</div>
                <div className="subtle">
                  {(journey.distanceMeters / 1000).toFixed(2)} km
                  {journey.endTime ? `, ended ${formatDateTime(journey.endTime)}` : ', still open'}
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="grid two">
        <SectionCard
          title="Upcoming reservations"
          description="A minimal weekly list lives in the reservations page."
          action={
            <Link className="link-button" to="/reservations">
              Manage reservations
            </Link>
          }
        >
          <ul className="plain-list">
            {reservations.length === 0 ? <li className="muted">No reservations yet.</li> : null}
            {reservations.map((reservation) => (
              <li className="record-item" key={reservation.id}>
                <strong>{getNameById(cars, reservation.carId)}</strong>
                <div className="subtle">{getNameById(users, reservation.userId)}</div>
                <div className="subtle">
                  {formatDateTime(reservation.startTime)} to {formatDateTime(reservation.endTime)}
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Admin"
          description="Keep the friend list and cars current without introducing auth yet."
          action={
            <Link className="link-button" to="/admin">
              Open admin
            </Link>
          }
        >
          <p className="muted">
            Add or rename cars, update labels, and maintain the small set of users who share access.
          </p>
        </SectionCard>
      </div>
    </div>
  )
}

function getNameById(items: Array<Car | User>, id: string) {
  return items.find((item) => item.id === id)?.name ?? id
}