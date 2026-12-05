import './personal-center.css'
import './pet-detail.css'
import PetPortrait from './PetPortrait'
import { Paw, ProfileIcon } from './ProfileIcons'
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

  // 详情仅调整展示结构，读取、编辑与归档仍使用原有流程。
  if (mode === 'detail') {
    return (
      <div className="pc-page pd-page">
        <header className="pc-header"><div className="pc-header-inner">
          <Link className="pc-logo" to="/"><Paw /><span>PetCure</span></Link>
          <span className="pc-current">我的宠物</span>
          <Link className="pd-home-link" to="/">返回个人中心</Link>
        </div></header>
        <main className="pc-main">
          <nav className="pc-breadcrumb" aria-label="当前位置"><Link to="/">个人中心</Link><span>/</span><Link to="/pets">我的宠物</Link><span>/</span><span aria-current="page">宠物详情</span></nav>
          <div className="pc-page-heading">
            <div><h1>宠物详情<span aria-hidden="true">〃</span></h1><p>关于它的小档案，记录相伴的开始。</p></div>
            <Link className="pc-secondary" to="/pets"><ProfileIcon name="back" />返回我的宠物</Link>
          </div>
          {error && <p className="pd-message pd-error" role="alert">{error}</p>}
          {!error && petId && !pet && <p className="pd-message" role="status">正在读取宠物档案…</p>}
          {pet && <>
            <div className="pd-layout">
              <aside className="pd-identity">
                <PetPortrait path={pet.avatarUrl} species={pet.species} onSessionEnded={onSessionEnded} />
                <h2>{pet.name}</h2>
                <p className="pd-species">{pet.species || '未填写物种'}{pet.breed && <> · {pet.breed}</>}</p>
                <span className="pd-sex">{sexLabels[pet.sex ?? 0] ?? '未知'}</span>
                <Link className="pc-primary pd-edit" to={`/pets/${petId}/edit`}><ProfileIcon name="edit" />编辑档案</Link>
                <img className="pd-pets" src="/images/profile-pets.png" alt="" />
              </aside>
              <div className="pd-content">
                <section className="pc-card pd-record" aria-labelledby="pd-basic-title">
                  <h2 id="pd-basic-title">基本档案</h2>
                  <dl className="pd-fields">
                    <div><dt>名字</dt><dd>{pet.name}</dd></div>
                    <div><dt>物种</dt><dd>{pet.species || '未填写'}</dd></div>
                    <div><dt>品种</dt><dd>{pet.breed || '未填写'}</dd></div>
                    <div><dt>性别</dt><dd>{sexLabels[pet.sex ?? 0] ?? '未知'}</dd></div>
                    <div><dt>毛色</dt><dd>{pet.color || '未填写'}</dd></div>
                    <div><dt>绝育状态</dt><dd>{neuteredLabels[pet.neuteredStatus ?? 0] ?? '未知'}</dd></div>
                  </dl>
                  <dl className="pd-fields pd-dates">
                    <div><dt>生日</dt><dd>{pet.birthday || '未填写'}{pet.birthday && pet.birthdayEstimated === 1 && <span className="pd-estimated">估算</span>}</dd></div>
                    <div><dt>到家日期</dt><dd>{pet.arrivalDate || '未填写'}</dd></div>
                  </dl>
                </section>
                <section className="pc-card pd-remark" aria-labelledby="pd-remark-title"><h2 id="pd-remark-title">备注</h2><p>{pet.remark || '未填写'}</p><span className="pd-remark-paw" aria-hidden="true"><Paw /></span></section>
                <div className="pd-archive"><p id="pd-archive-hint">归档后将从我的宠物列表中移除</p>
                  <button type="button" disabled={busy} onClick={confirmArchive} aria-describedby="pd-archive-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 4h18v5H3zM5 9v12h14V9M9 13l3 3 3-3" /></svg>{busy ? '归档中…' : '归档宠物'}</button>
                </div>
              </div>
            </div>
            <div className="pd-motto"><Paw /><p>每一个小日常，都是陪伴的印记。</p><span aria-hidden="true">♡</span></div>
          </>}
        </main>
        <footer className="pc-footer">PetCure · 记录日常，陪伴每一次成长</footer>
      </div>
    )
  }

  return (
    <div className="pc-page pd-page pe-page">
      <header className="pc-header"><div className="pc-header-inner">
        <Link className="pc-logo" to="/"><Paw /><span>PetCure</span></Link><span className="pc-current">我的宠物</span><Link className="pd-home-link" to="/">返回个人中心</Link>
      </div></header>
      <main className="pc-main">
        <nav className="pc-breadcrumb" aria-label="当前位置"><Link to="/">个人中心</Link><span>/</span><Link to="/pets">我的宠物</Link><span>/</span><span aria-current="page">{mode === 'new' ? '添加宠物' : '编辑宠物档案'}</span></nav>
        <div className="pc-page-heading"><div><h1>{mode === 'new' ? '添加宠物' : '编辑宠物档案'}<span aria-hidden="true">〃</span></h1><p>认真记录它的每一个小细节。</p></div><Link className="pc-secondary" to={petId ? `/pets/${petId}` : '/pets'}><ProfileIcon name="back" />{petId ? '返回宠物详情' : '返回我的宠物'}</Link></div>
        {error && <p className="pd-message pd-error" role="alert">{error}</p>}
        {!error && petId && !pet && <p className="pd-message" role="status">正在读取宠物档案…</p>}
        {(mode === 'new' || (mode === 'edit' && pet)) && <div className="pe-layout">
          <section className="pc-card pe-form-card" aria-labelledby="pe-form-title"><h2 id="pe-form-title">宠物资料</h2><p className="pe-form-hint">名字、物种和品种为必填项，其余资料可按实际情况填写。</p>
            <PetForm pet={pet ?? undefined} busy={busy} onSave={save} />
            <Link className="pc-secondary pe-cancel" to={petId ? `/pets/${petId}` : '/pets'}>取消</Link>
          </section>
          <aside className="pe-aside">
            {pet && <div className="pc-card pe-identity"><PetPortrait path={pet.avatarUrl} species={pet.species} onSessionEnded={onSessionEnded} /><h2>{pet.name}</h2><p>{pet.species} · {pet.breed}</p></div>}
            <div className="pe-tips"><h2><Paw />档案小提示</h2><p>不确定生日？可以勾选“生日为估算日期”，并填写一个估算的生日。</p><p>填写备注，记下它的小习惯和特别之处。</p><img src="/images/profile-pets.png" alt="" /></div>
          </aside>
        </div>}
      </main>
      <footer className="pc-footer">PetCure · 记录日常，陪伴每一次成长</footer>
    </div>
  )
}
