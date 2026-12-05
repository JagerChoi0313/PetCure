import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ApiError, archivePet, createPet, getErrorMessage, getPet, getToken, updatePet,
  type PetDetail, type PetProfile,
} from './api'
import PetForm, { neuteredLabels, sexLabels } from './PetForm'

type Props = {
  mode: 'new' | 'detail' | 'edit'
  onSessionEnded: (message: string) => void
}

export default function PetPage(props: Props) {
  const { petId } = useParams()
  if (props.mode !== 'new' && (!petId || !/^[1-9]\d*$/.test(petId))) {
    return <main className="pet-page"><Link to="/pets">返回宠物列表</Link><p>无效的宠物编号。</p></main>
  }
  return <PetRecord key={`${props.mode}:${petId}`} {...props} petId={petId} />
}

function PetRecord({ mode, petId, onSessionEnded }: Props & { petId?: string }) {
  const [pet, setPet] = useState<PetDetail | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const mounted = useRef(false)
  const navigate = useNavigate()

  useEffect(() => {
    mounted.current = true
    const controller = new AbortController()
    const token = getToken()
    if (!token) {
      onSessionEnded('请重新登录')
    } else if (petId) {
      void getPet(token, petId, controller.signal).then(detail => {
        if (!controller.signal.aborted && getToken() === token) setPet(detail)
      }).catch((reason: unknown) => {
        if (controller.signal.aborted || getToken() !== token) return
        if (reason instanceof ApiError && reason.status === 401) onSessionEnded('登录状态已失效，请重新登录')
        else setError(getErrorMessage(reason))
      })
    }
    return () => {
      mounted.current = false
      controller.abort()
    }
  }, [petId, onSessionEnded])

  async function submit(action: (token: string) => Promise<string>) {
    if (pending.current) return
    const token = getToken()
    if (!token) return onSessionEnded('请重新登录')
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const destination = await action(token)
      if (mounted.current && getToken() === token) void navigate(destination, { replace: true })
    } catch (reason) {
      if (!mounted.current || getToken() !== token) return
      if (reason instanceof ApiError && reason.status === 401) onSessionEnded('登录状态已失效，请重新登录')
      else setError(getErrorMessage(reason))
    } finally {
      pending.current = false
      if (mounted.current) setBusy(false)
    }
  }

  function save(data: PetProfile) {
    void submit(async token => {
      if (petId) {
        await updatePet(token, petId, data)
        return `/pets/${petId}`
      }
      await createPet(token, data)
      return '/pets'
    })
  }

  function confirmArchive() {
    if (!petId || !pet || !window.confirm(`归档“${pet.name}”后，它将从我的宠物列表中移除。确认归档？`)) return
    void submit(async token => {
      await archivePet(token, petId)
      return '/pets'
    })
  }

  return (
    <main className="pet-page">
      <nav><Link to="/">个人中心</Link> / <Link to="/pets">我的宠物</Link></nav>
      <h1>{mode === 'new' ? '添加宠物' : mode === 'edit' ? '编辑宠物档案' : '宠物详情'}</h1>
      {error && <p role="alert">{error}</p>}
      {!error && petId && !pet && <p role="status">正在读取宠物档案…</p>}
      {(mode === 'new' || (mode === 'edit' && pet)) && <>
        <PetForm pet={pet ?? undefined} busy={busy} onSave={save} />
        <Link to={petId ? `/pets/${petId}` : '/pets'}>取消</Link>
      </>}
      {mode === 'detail' && pet && <>
        <dl>
          <dt>名字</dt><dd>{pet.name}</dd>
          <dt>物种</dt><dd>{pet.species}</dd>
          <dt>品种</dt><dd>{pet.breed}</dd>
          <dt>性别</dt><dd>{sexLabels[pet.sex ?? 0] ?? '未知'}</dd>
          <dt>毛色</dt><dd>{pet.color || '未填写'}</dd>
          <dt>生日</dt><dd>{pet.birthday || '未填写'}{pet.birthday && pet.birthdayEstimated === 1 && '（估算）'}</dd>
          <dt>绝育状态</dt><dd>{neuteredLabels[pet.neuteredStatus ?? 0] ?? '未知'}</dd>
          <dt>到家日期</dt><dd>{pet.arrivalDate || '未填写'}</dd>
          <dt>备注</dt><dd>{pet.remark || '未填写'}</dd>
        </dl>
        <div className="pet-actions"><Link to={`/pets/${petId}/edit`}>编辑档案</Link>
          <button type="button" disabled={busy} onClick={confirmArchive}>{busy ? '归档中…' : '归档宠物'}</button></div>
      </>}
    </main>
  )
}
