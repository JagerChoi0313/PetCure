import { useState, type FormEvent } from 'react'
import type { PetDetail, PetProfile } from './api'

export const sexLabels = ['未知', '公', '母']
export const neuteredLabels = ['未知', '未绝育', '已绝育']

type Props = {
  pet?: PetDetail
  busy: boolean
  onSave: (data: PetProfile) => void
}

export default function PetForm({ pet, busy, onSave }: Props) {
  const [estimated, setEstimated] = useState(pet?.birthdayEstimated === 1)
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date())

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const text = (name: string) => String(fields.get(name) ?? '').trim()
    onSave({
      name: text('name'), species: text('species'), breed: text('breed'),
      sex: Number(fields.get('sex')), color: text('color') || null,
      birthday: text('birthday') || null, birthdayEstimated: estimated ? 1 : 0,
      neuteredStatus: Number(fields.get('neuteredStatus')),
      arrivalDate: text('arrivalDate') || null, remark: text('remark') || null,
    })
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <legend>宠物资料</legend>
        <label>名字（必填）<input name="name" defaultValue={pet?.name} required pattern={'.*\\S.*'} maxLength={50} /></label>
        <label>物种（必填）<input name="species" defaultValue={pet?.species} required pattern={'.*\\S.*'} maxLength={50} /></label>
        <label>品种（必填）<input name="breed" defaultValue={pet?.breed} required pattern={'.*\\S.*'} maxLength={100} /></label>
        <label>性别<select name="sex" defaultValue={pet?.sex ?? 0}>
          {sexLabels.map((label, value) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>毛色<input name="color" defaultValue={pet?.color ?? ''} maxLength={100} /></label>
        <label>生日<input type="date" name="birthday" defaultValue={pet?.birthday ?? ''} max={today} required={estimated} /></label>
        <label className="pet-checkbox"><input type="checkbox" checked={estimated} onChange={e => setEstimated(e.target.checked)} />生日为估算日期</label>
        <label>绝育状态<select name="neuteredStatus" defaultValue={pet?.neuteredStatus ?? 0}>
          {neuteredLabels.map((label, value) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>到家日期<input type="date" name="arrivalDate" defaultValue={pet?.arrivalDate ?? ''} /></label>
        <label>备注<textarea name="remark" defaultValue={pet?.remark ?? ''} rows={3} maxLength={1000} /></label>
        <button type="submit">{busy ? '保存中…' : '保存档案'}</button>
      </fieldset>
    </form>
  )
}
