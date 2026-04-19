実装完了後にPRを作成するコマンド。specドキュメントからPR内容を自動生成する。

issue番号またはSLUGを引数に受け取る（例: `/git-workflow 42`）。

未指定の場合は「issue番号を指定してください（例: /git-workflow 42）」と伝えて終了する。

引数: $ARGUMENTS

---

## SLUG の特定

引数が数値のみ → `spec/` 配下の全 `requirements.md` を走査し `issue:` が一致するものを探す。
- 見つかった → そのディレクトリ名をSLUGとして使う
- 見つからない → 「spec が見つかりません。先に `/create-spec <番号>` を実行してください。」と伝えて終了する

引数が数値以外 → SLUGとして直接扱う。

---

## Step 1: spec を読み込む

`spec/<SLUG>/requirements.md`、`spec/<SLUG>/design.md`、`spec/<SLUG>/tasks.md` をすべて読み込む。

いずれかに `## 背景・目的`、`## インターフェース`、`## タスク一覧` のセクションがない場合は「spec が未完成です。先に `/create-spec <ISSUE番号>` を完了させてください。」と伝えて終了する。

---

## Step 2: ブランチ確認

`git remote show origin | grep 'HEAD branch'` を実行してデフォルトブランチ名を取得する。

`git branch --show-current` を実行して現在のブランチを確認する。デフォルトブランチと一致する場合は「feature ブランチで作業してください。」と伝え、以下を提案して対処を待つ：

```
git checkout -b feature/<SLUG>
```

---

## Step 3: 未コミットの変更確認

`git status --short` を実行する。未コミットの変更がある場合は「未コミットの変更があります。コミットしてからPRを作成してください。」と伝えて終了する。

---

## Step 4: コミット確認

`git log --oneline <デフォルトブランチ>..HEAD` を実行する（Step 2で取得したデフォルトブランチ名を使う）。

spec コミット（`spec(` で始まるメッセージ）**以外** の実装コミットが0件の場合は「実装のコミットがありません。実装してからPRを作成してください。」と伝えて終了する。

---

## Step 5: spec を削除して commit

`git rm -r spec/<SLUG>` を実行する。

`spec/` 配下に他のディレクトリがなければ `spec/` 自体も削除する。

```
git commit -m "spec(<ISSUE番号>): PR作成のため削除"
```

---

## Step 6: PR 作成

Step 1で読み込んだ spec の内容を使ってPRを作成する。

**タイトル**: `requirements.md` の `label:` に応じてプレフィックスを付け、背景・目的の要点を1フレーズにまとめる。**50文字以内・体言止め**にする。
- `feature` → `Add: {要点}`
- `bug` → `Fix: {要点}`
- `refactor` → `Refactor: {要点}`
- ラベル不明 → プレフィックスなし

**ボディ**:

```markdown
## 概要

{requirements.md の背景・目的を1〜2文で要約}

## 変更内容

{git log の実装コミット（spec コミットを除く）と tasks.md のタスク一覧をもとに箇条書きで記述}

## 設計

{design.md のモジュール・コンポーネント設計とインターフェースを3〜5行で要約}

## 確認事項

{tasks.md の完了条件（Acceptance Criteria）をチェックリスト形式で転記}

- [ ] テストを追加・更新した
- [ ] 型エラーがない（tsc --noEmit）
- [ ] セルフレビュー済み

Closes #{ISSUE番号}
```

実行するコマンドをユーザーに見せてから `gh pr create` を実行する。

PR作成に失敗した場合は、Claude が `git revert HEAD --no-edit` を実行して Step 5 の spec 削除コミットを自動で復元する。その後「PRの作成に失敗しました: {エラー内容}。spec は復元済みです。」と伝えて終了する。

---

## Step 7: 完了

「PRを作成しました: {PR URL}」と伝えて終了する。
