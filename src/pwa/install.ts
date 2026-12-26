import { useSyncExternalStore } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
}

let promptEvent: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setPromptEvent(event: BeforeInstallPromptEvent | null) {
  promptEvent = event
  listeners.forEach((listener) => listener())
}

// React のマウントより前に届くことがあるため、モジュール読み込み時に購読する
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  setPromptEvent(event as BeforeInstallPromptEvent)
})
window.addEventListener('appinstalled', () => setPromptEvent(null))

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** インストールできるときだけ、プロンプトを開く関数を返す */
export function useInstallPrompt(): (() => void) | null {
  const event = useSyncExternalStore(subscribe, () => promptEvent)
  if (!event) return null
  return () => {
    // 同じイベントで prompt() は一度しか呼べない
    setPromptEvent(null)
    void event.prompt()
  }
}

export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}
