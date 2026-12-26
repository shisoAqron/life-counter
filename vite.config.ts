import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.PAGES_BASE || '/'

export default defineConfig({
  base,
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    rolldownOptions: {
      output: {
        // アプリ更新時に React 本体を再取得させないため、依存を別チャンクにする
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      // 登録は src/pwa/register.ts だけで行う
      injectRegister: false,
      registerType: 'prompt',
      // 公開ファイルは workbox.globPatterns で一括して集める
      includeManifestIcons: false,
      manifest: {
        name: 'ライフカウンター',
        short_name: 'ライフ',
        lang: 'ja',
        // id はオリジン基準で解決されるため、同じドメインの別アプリと区別できるよう公開パスを指定する
        id: base,
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#11151c',
        background_color: '#11151c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: 'life-counter',
        globPatterns: ['**/*.{html,js,css,png}'],
        // 公開ディレクトリ直下は precache の directoryIndex で index.html に対応する
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: false,
      },
    }),
  ],
})
