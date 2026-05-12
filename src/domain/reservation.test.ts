import { describe, expect, it } from 'vitest'
import { findReservationConflict, reservationsOverlap } from './reservation'

describe('reservation conflict checks', () => {
  it('detects overlap for the same car', () => {
    const overlap = reservationsOverlap(
      {
        carId: 'car-1',
        startTime: '2026-05-12T09:00:00.000Z',
        endTime: '2026-05-12T10:00:00.000Z',
      },
      {
        carId: 'car-1',
        startTime: '2026-05-12T09:30:00.000Z',
        endTime: '2026-05-12T11:00:00.000Z',
      },
    )

    expect(overlap).toBe(true)
  })

  it('finds the conflicting reservation and ignores other cars', () => {
    const conflict = findReservationConflict(
      [
        {
          id: 'reservation-1',
          carId: 'car-1',
          userId: 'user-1',
          startTime: '2026-05-12T09:00:00.000Z',
          endTime: '2026-05-12T10:00:00.000Z',
        },
        {
          id: 'reservation-2',
          carId: 'car-2',
          userId: 'user-2',
          startTime: '2026-05-12T09:00:00.000Z',
          endTime: '2026-05-12T10:00:00.000Z',
        },
      ],
      {
        id: 'candidate',
        carId: 'car-1',
        userId: 'user-3',
        startTime: '2026-05-12T09:45:00.000Z',
        endTime: '2026-05-12T10:15:00.000Z',
      },
    )

    expect(conflict?.id).toBe('reservation-1')
  })
})