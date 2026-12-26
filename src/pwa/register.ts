export type OfflineStatus = 'preparing' | 'ready' | 'unavailable'

export function registerServiceWorker(): void {
  // 開発時は HMR とキャッシュの干渉を避けるため登録しない
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // 登録に失敗してもオンラインの対戦は続けられる
    })
  })
}

/** precache を含む install が成功して Worker が有効になると 'ready' になる */
export function watchOfflineStatus(onChange: (status: OfflineStatus) => void): () => void {
  let active = true
  const report = (status: OfflineStatus) => {
    if (active) onChange(status)
  }
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    report('unavailable')
  } else {
    report('preparing')
    void navigator.serviceWorker.ready.then(() => report('ready'))
  }
  return () => {
    active = false
  }
}
