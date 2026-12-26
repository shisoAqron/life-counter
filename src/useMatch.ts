import { useEffect, useReducer, useState } from 'react'
import { matchReducer } from './game/match'
import { loadMatch, saveMatch, storageKey } from './game/storage'

const KEY = storageKey(import.meta.env.BASE_URL)
const getStorage = () => window.localStorage

export function useMatch() {
  const [state, dispatch] = useReducer(matchReducer, null, () => loadMatch(getStorage, KEY))
  const [saveFailed, setSaveFailed] = useState(false)

  // 状態は操作でだけ変わるので、秒ごとの書き込みは起きない
  useEffect(() => {
    setSaveFailed(!saveMatch(getStorage, KEY, state))
  }, [state])

  return { state, dispatch, saveFailed }
}
