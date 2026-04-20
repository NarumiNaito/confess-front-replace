// フェーズ3で src/templates/Page404 に移行予定
// 現時点では既存の Page404 が react-router-dom に依存しているためプレースホルダーを使用
export default function NotFound() {
  return (
    <main>
      <h1>404 - ページが見つかりません</h1>
      <p>フェーズ3で移行予定</p>
    </main>
  )
}
