# ライフカウンター

スマートフォンを対戦卓に置き、2人でライフと経過時間を管理する Web アプリ。ホーム画面に追加するとオフラインでも使える。

## 必要なもの

- Node.js `^22.12.0 || ^24.0.0 || >=26.0.0`（CI は `.nvmrc` の版を使う）

## 動作確認の手順

```sh
npm ci
npm test
npm run dev
```

| コマンド | 目的 |
| --- | --- |
| `npm run dev` | 開発サーバー（http://localhost:5173/ 、HMR 有効、Service Worker 無効） |
| `npm run dev -- --host 0.0.0.0` | 同一 LAN のスマホから、表示された Network URL でレイアウトとタッチ操作を確認する |
| `npm run typecheck` | 型検査 |
| `npm test` | 単体テスト |
| `npm run build` | 型検査と本番ビルド（`dist/`） |
| `npm run preview` | 直前の `dist/` を配信する（http://localhost:4173/ ）。変更後は再ビルドする |

`--host 0.0.0.0` は信頼できる LAN でだけ使う。

### 公開パスを指定した確認

```sh
PAGES_BASE=/life-counter/ npm run build
PAGES_BASE=/life-counter/ npm run preview
```

http://localhost:4173/life-counter/ を開く。

PWA（オフライン起動、ホーム画面への追加）は、PC の localhost か、端末が信頼する HTTPS で確認する。LAN 内 IP への HTTP 接続では Service Worker が動かない。

## GitHub Pages への公開

1. リポジトリの Settings → Pages → Source で **GitHub Actions** を選ぶ。
2. `main` に push すると、テストとビルドに成功した場合だけデプロイする。

公開パス（`PAGES_BASE`）は Pages の設定から自動で決まる。

## ホーム画面への追加

- Android Chrome: 画面の「？」から「ホーム画面に追加」を押すか、ブラウザのメニューから追加する。
- iPhone: Safari の共有メニューから「ホーム画面に追加」を選び、「Webアプリとして開く」を有効にする。

追加した後、オンラインで一度起動し、「？」に「オフラインで使う準備ができました」と出ることを確認する。

新しい版は、このアプリを開いている画面をすべて閉じて開き直すと有効になる。対戦の状態は引き継ぐ。

## 制約

- 経過時間は端末の時計から計算する。計測中に時計を手動で変更すると、表示がずれる。
- 対戦状態はブラウザの localStorage に保存する。保存できない環境では、再読み込みすると復元できない。
- 同じ端末で複数のタブを開くと、最後に操作したタブの状態が保存される。
- ヒンジ回避は、`viewport-segments` に対応するブラウザでだけ働く。

## アイコンの再生成

```sh
for s in 192 512; do rsvg-convert -w $s -h $s assets/icon.svg -o public/icons/icon-$s.png; done
rsvg-convert -w 180 -h 180 assets/icon.svg -o public/icons/apple-touch-icon.png
```
