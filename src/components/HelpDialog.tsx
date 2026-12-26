import { useEffect, useState } from 'react'
import { isStandalone, useInstallPrompt } from '../pwa/install'
import { watchOfflineStatus, type OfflineStatus } from '../pwa/register'
import { Dialog } from './Dialog'

const OFFLINE_TEXT: Record<OfflineStatus, string> = {
  preparing: 'オフラインで使う準備をしています。',
  ready: 'オフラインで使う準備ができました。',
  unavailable: 'この環境ではオフラインで使えません。',
}

export function HelpDialog({ onClose }: { onClose: () => void }) {
  const install = useInstallPrompt()
  const [offline, setOffline] = useState<OfflineStatus>('preparing')
  useEffect(() => watchOfflineStatus(setOffline), [])

  return (
    <Dialog title="ヘルプ" onClose={onClose}>
      <p>{OFFLINE_TEXT[offline]}</p>
      {!isStandalone() && (
        <>
          <h3>ホーム画面に追加</h3>
          {install && (
            <button type="button" className="button button--primary" onClick={install}>
              ホーム画面に追加
            </button>
          )}
          <p>
            iPhone は Safari の共有メニューから「ホーム画面に追加」を選び、「Webアプリとして開く」を有効にします。
          </p>
        </>
      )}
      <h3>バグ・改善の希望</h3>
      <p>バグや改善の希望はこちらまでお寄せください。</p>
      <a
        className="link"
        href="https://github.com/shisoAqron/life-counter/issues"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub Issues を開く
      </a>
      <div className="actions">
        <button type="button" className="button" autoFocus onClick={onClose}>
          閉じる
        </button>
      </div>
    </Dialog>
  )
}
