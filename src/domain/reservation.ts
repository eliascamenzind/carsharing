import type { Reservation } from './types'

export function reservationsOverlap(
  left: Pick<Reservation, 'carId' | 'startTime' | 'endTime'>,
  right: Pick<Reservation, 'carId' | 'startTime' | 'endTime'>,
) {
  if (left.carId !== right.carId) {
    return false
  }

  const leftStart = new Date(left.startTime).getTime()
  const leftEnd = new Date(left.endTime).getTime()
  const rightStart = new Date(right.startTime).getTime()
  const rightEnd = new Date(right.endTime).getTime()

  return leftStart < rightEnd && rightStart < leftEnd
}

export function findReservationConflict(
  reservations: Reservation[],
  candidate: Reservation,
  ignoredReservationId?: string,
) {
  return reservations.find((reservation) => {
    if (reservation.id === ignoredReservationId) {
      return false
    }

    return reservationsOverlap(reservation, candidate)
  })
}