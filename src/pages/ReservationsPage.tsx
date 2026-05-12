import { useEffect, useState } from 'react'
import { useData } from '../app/useData'
import { SectionCard } from '../components/SectionCard'
import { findReservationConflict } from '../domain/reservation'
import type { Car, Reservation, User } from '../domain/types'
import {
  addDays,
  formatDateTime,
  formatDayLabel,
  getStartOfWeek,
  isWithinWeek,
  toDateTimeLocalValue,
} from '../utils/datetime'
import { createId } from '../utils/ids'

type ReservationForm = {
  carId: string
  userId: string
  startTime: string
  endTime: string
  note: string
}

export function ReservationsPage() {
  const { repos, refreshToken, notifyChanged } = useData()
  const [cars, setCars] = useState<Car[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [weekStart, setWeekStart] = useState(() => getStartOfWeek(new Date()))
  const [form, setForm] = useState<ReservationForm>({
    carId: '',
    userId: '',
    startTime: toDateTimeLocalValue(new Date()),
    endTime: toDateTimeLocalValue(addDays(new Date(), 1 / 24)),
    note: '',
  })
  const [error, setError] = useState<string | undefined>()
  const [message, setMessage] = useState<string | undefined>()

  useEffect(() => {
    void Promise.all([repos.cars.list(), repos.users.list(), repos.reservations.list()]).then(
      ([loadedCars, loadedUsers, loadedReservations]) => {
        setCars(loadedCars)
        setUsers(loadedUsers)
        setReservations(loadedReservations)
        setForm((currentValue) => ({
          ...currentValue,
          carId: currentValue.carId || loadedCars[0]?.id || '',
          userId: currentValue.userId || loadedUsers[0]?.id || '',
        }))
      },
    )
  }, [refreshToken, repos])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.carId || !form.userId) {
      setError('Choose both a car and a user before creating a reservation.')
      return
    }

    if (new Date(form.startTime) >= new Date(form.endTime)) {
      setError('The end time must be after the start time.')
      return
    }

    const reservation: Reservation = {
      id: createId('reservation'),
      carId: form.carId,
      userId: form.userId,
      startTime: new Date(form.startTime).toISOString(),
      endTime: new Date(form.endTime).toISOString(),
      note: form.note.trim() || undefined,
    }

    const conflict = findReservationConflict(reservations, reservation)

    if (conflict) {
      setError('This car is already reserved during that time slot.')
      return
    }

    const hasConflict = await repos.reservations.hasConflict(reservation)

    if (hasConflict) {
      setError('This reservation conflicts with another saved booking for the same car.')
      return
    }

    await repos.reservations.create(reservation)
    setMessage('Reservation saved locally.')
    setError(undefined)
    setForm((currentValue) => ({
      ...currentValue,
      note: '',
    }))
    notifyChanged()
  }

  async function handleDeleteReservation(id: string) {
    await repos.reservations.delete(id)
    setMessage('Reservation removed.')
    setError(undefined)
    notifyChanged()
  }

  const weeklyReservations = reservations.filter((reservation) =>
    isWithinWeek(new Date(reservation.startTime), weekStart),
  )
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Reservations</h2>
          <p>Minimal weekly view with overlap protection per car.</p>
        </div>
        <div className="button-row">
          <button className="button-secondary" type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>
            Previous week
          </button>
          <button className="button-secondary" type="button" onClick={() => setWeekStart(getStartOfWeek(new Date()))}>
            This week
          </button>
          <button className="button-secondary" type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
            Next week
          </button>
        </div>
      </div>

      {error ? <p className="message error">{error}</p> : null}
      {message ? <p className="message">{message}</p> : null}

      <div className="grid two">
        <SectionCard title="Create reservation" description="Built with plain inputs and built-in Date handling.">
          <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="reservation-car">Car</label>
                <select
                  id="reservation-car"
                  value={form.carId}
                  onChange={(event) => setForm({ ...form, carId: event.target.value })}
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="reservation-user">User</label>
                <select
                  id="reservation-user"
                  value={form.userId}
                  onChange={(event) => setForm({ ...form, userId: event.target.value })}
                >
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="reservation-start">Start</label>
                <input
                  id="reservation-start"
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(event) => setForm({ ...form, startTime: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="reservation-end">End</label>
                <input
                  id="reservation-end"
                  type="datetime-local"
                  value={form.endTime}
                  onChange={(event) => setForm({ ...form, endTime: event.target.value })}
                />
              </div>
              <div className="field full">
                <label htmlFor="reservation-note">Note</label>
                <textarea
                  id="reservation-note"
                  value={form.note}
                  onChange={(event) => setForm({ ...form, note: event.target.value })}
                  placeholder="Optional note, pickup reminder, or charging detail"
                />
              </div>
            </div>
            <div>
              <button className="button-primary" type="submit">
                Save reservation
              </button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="All upcoming reservations" description="Delete bookings directly from the list.">
          <ul className="plain-list">
            {reservations.length === 0 ? <li className="muted">No reservations created yet.</li> : null}
            {reservations.map((reservation) => (
              <li className="record-item" key={reservation.id}>
                <div className="split">
                  <div>
                    <strong>{cars.find((car) => car.id === reservation.carId)?.name ?? reservation.carId}</strong>
                    <div className="subtle">{users.find((user) => user.id === reservation.userId)?.name ?? reservation.userId}</div>
                    <div className="subtle">
                      {formatDateTime(reservation.startTime)} to {formatDateTime(reservation.endTime)}
                    </div>
                    {reservation.note ? <div className="subtle">{reservation.note}</div> : null}
                  </div>
                  <button
                    className="button-danger"
                    type="button"
                    onClick={() => void handleDeleteReservation(reservation.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Weekly view" description={`Week of ${formatDayLabel(weekStart)}`}>
        <div className="weekly-columns">
          {days.map((day) => {
            const dayReservations = weeklyReservations.filter((reservation) => {
              const reservationDate = new Date(reservation.startTime)
              return reservationDate.toDateString() === day.toDateString()
            })

            return (
              <div className="section-card day-column stack" key={day.toISOString()}>
                <h4>{formatDayLabel(day)}</h4>
                {dayReservations.length === 0 ? <p className="muted">No bookings</p> : null}
                {dayReservations.map((reservation) => (
                  <div className="reservation-item" key={reservation.id}>
                    <strong>{cars.find((car) => car.id === reservation.carId)?.name ?? reservation.carId}</strong>
                    <div className="subtle">{users.find((user) => user.id === reservation.userId)?.name ?? reservation.userId}</div>
                    <div className="subtle">
                      {formatDateTime(reservation.startTime)} to {formatDateTime(reservation.endTime)}
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </SectionCard>
    </div>
  )
}