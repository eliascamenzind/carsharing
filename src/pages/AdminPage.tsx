import { useEffect, useState } from 'react'
import { useData } from '../app/useData'
import { SectionCard } from '../components/SectionCard'
import type { Car, User } from '../domain/types'
import { createId } from '../utils/ids'

type CarForm = {
  id?: string
  name: string
  plateOrLabel: string
}

type UserForm = {
  id?: string
  name: string
}

const emptyCarForm: CarForm = { name: '', plateOrLabel: '' }
const emptyUserForm: UserForm = { name: '' }

export function AdminPage() {
  const { repos, refreshToken, notifyChanged } = useData()
  const [cars, setCars] = useState<Car[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [carForm, setCarForm] = useState<CarForm>(emptyCarForm)
  const [userForm, setUserForm] = useState<UserForm>(emptyUserForm)
  const [message, setMessage] = useState<string | undefined>()

  useEffect(() => {
    void Promise.all([repos.cars.list(), repos.users.list()]).then(([loadedCars, loadedUsers]) => {
      setCars(loadedCars)
      setUsers(loadedUsers)
    })
  }, [refreshToken, repos])

  async function handleSaveCar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const car: Car = {
      id: carForm.id ?? createId('car'),
      name: carForm.name.trim(),
      plateOrLabel: carForm.plateOrLabel.trim() || undefined,
    }

    if (!car.name) {
      return
    }

    if (carForm.id) {
      await repos.cars.update(car)
      setMessage('Car updated.')
    } else {
      await repos.cars.create(car)
      setMessage('Car created.')
    }

    setCarForm(emptyCarForm)
    notifyChanged()
  }

  async function handleSaveUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const user: User = {
      id: userForm.id ?? createId('user'),
      name: userForm.name.trim(),
    }

    if (!user.name) {
      return
    }

    if (userForm.id) {
      await repos.users.update(user)
      setMessage('User updated.')
    } else {
      await repos.users.create(user)
      setMessage('User created.')
    }

    setUserForm(emptyUserForm)
    notifyChanged()
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Admin</h2>
          <p>Basic local CRUD for friends and shared cars.</p>
        </div>
      </div>

      {message ? <p className="message">{message}</p> : null}

      <div className="grid two">
        <SectionCard title="Cars" description="Create, rename, label, or remove a car.">
          <form className="stack" onSubmit={(event) => void handleSaveCar(event)}>
            <div className="field">
              <label htmlFor="car-name">Name</label>
              <input
                id="car-name"
                value={carForm.name}
                onChange={(event) => setCarForm({ ...carForm, name: event.target.value })}
                placeholder="Red Mini"
              />
            </div>
            <div className="field">
              <label htmlFor="car-label">Plate or label</label>
              <input
                id="car-label"
                value={carForm.plateOrLabel}
                onChange={(event) => setCarForm({ ...carForm, plateOrLabel: event.target.value })}
                placeholder="ZH-101"
              />
            </div>
            <div className="button-row">
              <button className="button-primary" type="submit">
                {carForm.id ? 'Update car' : 'Add car'}
              </button>
              {carForm.id ? (
                <button className="button-secondary" type="button" onClick={() => setCarForm(emptyCarForm)}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Label</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id}>
                  <td>{car.name}</td>
                  <td>{car.plateOrLabel ?? '—'}</td>
                  <td>
                    <div className="button-row">
                      <button
                        className="button-secondary"
                        type="button"
                        onClick={() => setCarForm({ id: car.id, name: car.name, plateOrLabel: car.plateOrLabel ?? '' })}
                      >
                        Edit
                      </button>
                      <button
                        className="button-danger"
                        type="button"
                        onClick={() => {
                          void repos.cars.delete(car.id).then(() => {
                            setMessage('Car deleted.')
                            notifyChanged()
                          })
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>

        <SectionCard title="Users" description="Keep the friends list minimal and editable.">
          <form className="stack" onSubmit={(event) => void handleSaveUser(event)}>
            <div className="field">
              <label htmlFor="user-name">Name</label>
              <input
                id="user-name"
                value={userForm.name}
                onChange={(event) => setUserForm({ ...userForm, name: event.target.value })}
                placeholder="Alex"
              />
            </div>
            <div className="button-row">
              <button className="button-primary" type="submit">
                {userForm.id ? 'Update user' : 'Add user'}
              </button>
              {userForm.id ? (
                <button className="button-secondary" type="button" onClick={() => setUserForm(emptyUserForm)}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>
                    <div className="button-row">
                      <button
                        className="button-secondary"
                        type="button"
                        onClick={() => setUserForm({ id: user.id, name: user.name })}
                      >
                        Edit
                      </button>
                      <button
                        className="button-danger"
                        type="button"
                        onClick={() => {
                          void repos.users.delete(user.id).then(() => {
                            setMessage('User deleted.')
                            notifyChanged()
                          })
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>
      </div>
    </div>
  )
}