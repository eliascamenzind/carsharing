import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useData } from '../app/useData'
import { SectionCard } from '../components/SectionCard'
import { haversineDistanceMeters, shouldUseSample } from '../domain/distance'
import type { Car, CoordinatesSample, Journey, User } from '../domain/types'
import { formatDateTime, formatDuration } from '../utils/datetime'
import { createId } from '../utils/ids'

type RunningJourney = {
  journey: Journey
  startedAtMs: number
  latestSample?: CoordinatesSample
}

export function JourneyPage() {
  const { carId } = useParams()
  const { repos, refreshToken, notifyChanged } = useData()
  const [car, setCar] = useState<Car | undefined>()
  const [isLoading, setIsLoading] = useState(true)
  const [users, setUsers] = useState<User[]>([])
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [runningJourney, setRunningJourney] = useState<RunningJourney | undefined>()
  const [elapsedMs, setElapsedMs] = useState(0)
  const [message, setMessage] = useState<string | undefined>()
  const [error, setError] = useState<string | undefined>()
  const watchIdRef = useRef<number | undefined>(undefined)
  const runningJourneyRef = useRef<RunningJourney | undefined>(undefined)

  function stopGeolocationWatch() {
    if (watchIdRef.current !== undefined) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = undefined
    }
  }

  useEffect(() => {
    if (!carId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    void Promise.all([repos.cars.getById(carId), repos.users.list(), repos.journeys.listByCar(carId)]).then(
      ([loadedCar, loadedUsers, loadedJourneys]) => {
        setCar(loadedCar)
        setUsers(loadedUsers)
        setJourneys(loadedJourneys)
        setSelectedUserId((currentValue) => currentValue || loadedUsers[0]?.id || '')
        setIsLoading(false)
      },
    )
  }, [carId, refreshToken, repos])

  useEffect(() => {
    runningJourneyRef.current = runningJourney

    if (!runningJourney) {
      return
    }

    const intervalId = window.setInterval(() => {
      setElapsedMs(Date.now() - runningJourney.startedAtMs)
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [runningJourney])

  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (!runningJourneyRef.current) {
        return
      }

      event.preventDefault()
      event.returnValue = 'A journey is still running and will stop if you leave this page.'
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      stopGeolocationWatch()
    }
  }, [])

  async function handleStartJourney() {
    if (!carId) {
      return
    }

    if (!selectedUserId) {
      setError('Choose a user before starting a journey.')
      return
    }

    if (!('geolocation' in navigator)) {
      setError('Geolocation is not available in this browser.')
      return
    }

    const startedAt = new Date().toISOString()
    const initialJourney: Journey = {
      id: createId('journey'),
      carId,
      userId: selectedUserId,
      startTime: startedAt,
      distanceMeters: 0,
      points: 0,
    }
    const nextRunningJourney: RunningJourney = {
      journey: initialJourney,
      startedAtMs: Date.now(),
    }

    await repos.journeys.create(initialJourney)
    setRunningJourney(nextRunningJourney)
    setElapsedMs(0)
    setMessage('Journey started. Waiting for a usable GPS point.')
    setError(undefined)
    notifyChanged()

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const sample: CoordinatesSample = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          recordedAt: position.timestamp,
        }

        if (!shouldUseSample(sample)) {
          setMessage('Ignoring a low-quality GPS sample until accuracy improves.')
          return
        }

        setMessage(undefined)
        setRunningJourney((currentValue) => {
          if (!currentValue) {
            return currentValue
          }

          const incrementalDistance = currentValue.latestSample
            ? haversineDistanceMeters(currentValue.latestSample, sample)
            : 0
          const nextDistance = currentValue.journey.distanceMeters + incrementalDistance
          const updatedJourney: Journey = {
            ...currentValue.journey,
            distanceMeters: nextDistance,
            points: Number((nextDistance / 1000).toFixed(1)),
          }
          const updatedState: RunningJourney = {
            ...currentValue,
            journey: updatedJourney,
            latestSample: sample,
          }

          void repos.journeys.update(updatedJourney)
          return updatedState
        })
      },
      async (geolocationError) => {
        if (geolocationError.code === geolocationError.PERMISSION_DENIED) {
          setError('Location permission was denied. Allow access to track journeys.')
        } else {
          setError('Unable to read your location right now. Try again in a moment.')
        }

        stopGeolocationWatch()

        if (runningJourneyRef.current) {
          await repos.journeys.delete(runningJourneyRef.current.journey.id)
          setRunningJourney(undefined)
          notifyChanged()
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10_000,
      },
    )
  }

  async function handleEndJourney() {
    if (!runningJourneyRef.current) {
      return
    }

    const completedJourney: Journey = {
      ...runningJourneyRef.current.journey,
      endTime: new Date().toISOString(),
    }

    await repos.journeys.update(completedJourney)
    stopGeolocationWatch()
    setRunningJourney(undefined)
    setElapsedMs(0)
    setMessage('Journey saved locally on this device.')
    setError(undefined)
    notifyChanged()
  }

  if (isLoading) {
    return <p className="message">Loading car details...</p>
  }

  if (!carId || !car) {
    return (
      <div className="stack">
        <p className="message error">The requested car link could not be found.</p>
        <Link className="link-button" to="/">
          Back to home
        </Link>
      </div>
    )
  }

  const journeyDistanceKm = ((runningJourney?.journey.distanceMeters ?? 0) / 1000).toFixed(2)

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>{car.name}</h2>
          <p>
            Deep link entry for {car.plateOrLabel ?? 'shared car'}. This route is ready for QR or NFC
            entry later.
          </p>
        </div>
        <Link className="link-button" to="/">
          Back to cars
        </Link>
      </div>

      {error ? <p className="message error">{error}</p> : null}
      {message ? <p className="message">{message}</p> : null}
      {runningJourney ? (
        <p className="message warning">
          A journey is running. If you leave this page, tracking stops and the browser warns first.
        </p>
      ) : null}

      <div className="grid two">
        <SectionCard title="Journey tracker" description="GPS samples update distance as you drive.">
          <div className="stack">
            <div className="field">
              <label htmlFor="journey-user">User</label>
              <select
                id="journey-user"
                value={selectedUserId}
                onChange={(event) => setSelectedUserId(event.target.value)}
                disabled={Boolean(runningJourney)}
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="journey-kpis">
              <div className="kpi">
                <span className="muted">Elapsed</span>
                <strong>{formatDuration(elapsedMs)}</strong>
              </div>
              <div className="kpi">
                <span className="muted">Distance</span>
                <strong>{journeyDistanceKm} km</strong>
              </div>
              <div className="kpi">
                <span className="muted">Points</span>
                <strong>{runningJourney?.journey.points?.toFixed(1) ?? '0.0'}</strong>
              </div>
            </div>

            <div className="button-row">
              <button
                className="button-primary"
                type="button"
                onClick={() => void handleStartJourney()}
                disabled={Boolean(runningJourney)}
              >
                Start journey
              </button>
              <button
                className="button-secondary"
                type="button"
                onClick={() => void handleEndJourney()}
                disabled={!runningJourney}
              >
                End journey
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent journeys for this car"
          description="Stored locally in IndexedDB behind the repo abstraction."
        >
          <ul className="plain-list">
            {journeys.length === 0 ? <li className="muted">No journeys for this car yet.</li> : null}
            {journeys.slice(0, 6).map((journey) => (
              <li className="record-item" key={journey.id}>
                <strong>{users.find((user) => user.id === journey.userId)?.name ?? journey.userId}</strong>
                <div className="subtle">Started {formatDateTime(journey.startTime)}</div>
                <div className="subtle">{(journey.distanceMeters / 1000).toFixed(2)} km</div>
                <div className="subtle">{journey.endTime ? `Ended ${formatDateTime(journey.endTime)}` : 'In progress'}</div>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}