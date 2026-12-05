import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError, getErrorMessage, getMyPets, getToken, type PetSummary } from './api'
import './pets.css'

export function PetList({ onSessionEnded }: { onSessionEnded: (message: string) => void }) {
  const [pets, setPets] = useState<PetSummary[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = getToken()
    if (!token) {
      onSessionEnded('请重新登录')
      return
    }

    const controller = new AbortController()
    void getMyPets(token, controller.signal).then((list) => {
      if (controller.signal.aborted || getToken() !== token) return
      setPets(list)
    }).catch((reason: unknown) => {
      if (controller.signal.aborted || getToken() !== token) return
      if (reason instanceof ApiError && reason.status === 401) {
        onSessionEnded('登录状态已失效，请重新登录')
      } else {
        setError(getErrorMessage(reason))
      }
    })
    return () => controller.abort()
  }, [onSessionEnded])

  return (
    <section className="pc-card pc-overview-card" aria-labelledby="pets-title">
      <div className="pet-list-heading"><h2 id="pets-title">我的宠物</h2><Link to="/pets/new">添加宠物</Link></div>
      {error && <p role="alert">{error}</p>}
      {!error && pets === null && <p role="status">正在加载宠物档案…</p>}
      {pets?.length === 0 && <p>你还没有宠物档案。</p>}
      {pets && pets.length > 0 && (
        <ul>
          {pets.map((pet) => (
            <li key={pet.id}><Link to={`/pets/${pet.id}`}>{pet.name}</Link> · {pet.species} · {pet.breed}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
