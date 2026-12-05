import { useEffect, useState } from 'react'
import { ApiError, getAvatarBlob, getToken } from './api'
import { Paw } from './ProfileIcons'

// 头像通过现有的带令牌读取方法展示；未设置或读取失败时显示占位插画。
export default function PetPortrait({ path, species, onSessionEnded }: {
  path: string | null
  species: string
  onSessionEnded: (message: string) => void
}) {
  const [image, setImage] = useState<{ path: string; source: string } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!path) return
    const token = getToken()
    if (!token) return
    const controller = new AbortController()
    let objectUrl = ''
    void getAvatarBlob(token, path, controller.signal).then(blob => {
      if (controller.signal.aborted || getToken() !== token) return
      objectUrl = URL.createObjectURL(blob)
      setImage({ path, source: objectUrl })
      setFailed(false)
    }).catch((error: unknown) => {
      if (controller.signal.aborted || getToken() !== token) return
      if (error instanceof ApiError && error.status === 401) {
        onSessionEnded('登录状态已失效，请重新登录')
      }
    })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path, onSessionEnded])

  const animal = /猫|cat/i.test(species) ? 'cat' : /犬|狗|dog/i.test(species) ? 'dog' : 'other'
  return (
    <span className={`pet-portrait pet-portrait-${animal}`} aria-hidden="true">
      {image?.path === path && !failed
        ? <img src={image.source} alt="" onError={() => setFailed(true)} />
        : animal === 'other' ? <Paw /> : <span className="pet-portrait-illustration" />}
    </span>
  )
}
