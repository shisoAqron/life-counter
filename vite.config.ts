import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.PAGES_BASE || '/'
// リンクカードの URL は絶対指定が必要。CI では Pages の公開 URL を渡す
const siteUrl = process.env.SITE_URL || 'https://shisoaqron.github.io/life-counter/'

const linkCard: Plugin = {
  name: 'link-card',
  transformIndexHtml() {
    const title = 'ライフカウンター'
    const description =
      '2人のライフと経過時間を1台のスマホで管理。ホーム画面に追加するとオフラインでも使えます。'
    const image = new URL('icons/icon-512.png', siteUrl).href
    const properties = {
      'og:type': 'website',
      'og:site_name': title,
      'og:title': title,
      'og:description': description,
      'og:url': siteUrl,
      'og:locale': 'ja_JP',
      'og:image': image,
      'og:image:width': '512',
      'og:image:height': '512',
      'og:image:alt': 'ライフカウンターのアイコン',
    }
    const names = { description, 'twitter:card': 'summary' }
    return [
      ...Object.entries(properties).map(([property, content]) => ({
        tag: 'meta',
        attrs: { property, content },
        injectTo: 'head' as const,
      })),
      ...Object.entries(names).map(([name, content]) => ({
        tag: 'meta',
        attrs: { name, content },
        injectTo: 'head' as const,
      })),
    ]
  },
}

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
    linkCard,
    VitePWA({
      // 登録は src/pwa/register.ts だけで行う
      injectRegister: false,
      registerType: 'prompt',
      // 公開ファイルは workbox.globPatterns で一括して集める
      includeManifestIcons: false,
      manifest: {
        name: 'ライフカウンター',
        short_name: 'ライフカウンター',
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
