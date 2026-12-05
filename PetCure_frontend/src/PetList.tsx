import PetPortrait from './PetPortrait'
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
    <section className="pc-card pc-pets" aria-labelledby="pets-title">
      <div className="pet-list-heading">
        <div className="pet-list-title"><h2 id="pets-title">我的宠物</h2>
          {pets && pets.length > 0 && <span className="pet-list-count">{pets.length} 位小伙伴</span>}
        </div>
        <Link className="pet-add-link" to="/pets/new"><span aria-hidden="true">＋</span>添加宠物</Link>
      </div>
      {error && <p className="pet-list-message pet-list-error" role="alert">{error}</p>}
      {!error && pets === null && <p className="pet-list-message" role="status">正在加载宠物档案…</p>}
      {pets?.length === 0 && <div className="pet-list-empty">
        <span className="pet-empty-paw" aria-hidden="true">♡</span>
        <div><p>你还没有宠物档案。</p><span>点击“添加宠物”，记录你的小伙伴。</span></div>
      </div>}
      {pets && pets.length > 0 && (
        <ul className="pet-card-grid">
          {pets.map((pet) => (
            <li key={pet.id}>
              <Link className="pet-summary-card" to={`/pets/${pet.id}`} aria-label={`查看${pet.name}的宠物档案`}>
                <PetPortrait path={pet.avatarUrl} species={pet.species} onSessionEnded={onSessionEnded} />
                <div className="pet-summary-info"><h3>{pet.name}</h3><p>{pet.species || '未填写物种'}{pet.breed && <> · {pet.breed}</>}</p></div>
                <span className="pet-card-arrow" aria-hidden="true">›</span>
                <span className="pet-card-caption">查看档案</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
