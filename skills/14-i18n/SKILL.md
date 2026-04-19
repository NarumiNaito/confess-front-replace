---
name: 14-i18n
description: 多言語対応・i18n・next-intl・react-i18nextを実装・レビューするとき。ハードコード文字列・日時・数値フォーマットの漏れを検出する
---

## i18nチェックリスト

### 確認ポイント
- 文字列がハードコードされてないか（i18nキーを使ってるか）
- 日付・通貨・数値のフォーマットがロケール対応してるか
- RTL言語への対応（将来的に必要か確認）

```tsx
// 悪い例
<p>こんにちは、{user.name}さん</p> // ハードコード → 指摘

// 良い例
<p>{t('greeting', { name: user.name })}</p>

// 日付フォーマット
new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
```

### アンチパターン検出
- 表示文字列が直接JSXにハードコード（多言語予定がある場合）→ **指摘**
- 日付を単純に `.toString()` で表示 → **指摘**
- 通貨を `${amount}円` でハードコード → **指摘**
