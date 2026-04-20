# spec-driven

仕様駆動開発のテンプレート一式。実務プロジェクトにコピーして使う。

## セットアップ

```bash
SPEC_DRIVEN=~/Documents/skills/spec-driven
YOUR_PROJECT=/path/to/your-project

# コマンドをグローバルに登録（一度だけ）
mkdir -p ~/.claude/commands
cp "$SPEC_DRIVEN/.claude/commands/create-spec.md" ~/.claude/commands/
cp "$SPEC_DRIVEN/.claude/commands/git-workflow.md" ~/.claude/commands/

# プロジェクトに issue/PR テンプレートを導入
cp -r "$SPEC_DRIVEN/.github" "$YOUR_PROJECT/"
```

コマンドを更新した場合はコピーを再実行して同期する。

---

## ワークフロー

```
Issue作成（例: #42）
  ↓
/create-spec 42
  → issue取得 → slug自動生成 → feature/<slug> ブランチ作成
  → requirements: Claudeが質問 → requirements.md 生成 → 承認 → commit
  → design:       Claudeが提案 → design.md 生成       → 承認 → commit
  → tasks:        Claudeが提案 → tasks.md 生成        → 承認 → commit
  ↓
実装・コミット
  ↓
/git-workflow 42
  → spec削除 commit → specからPRボディ自動生成 → gh pr create
```

### git log で進行が見える

```
$ git log --oneline feature/42-user-auth

8f9a0b1 test(42): 認証テスト追加
b4c5d6e feat(42): ログイン画面追加
d1e2f3a feat(42): ユーザー認証API実装
─── ここから実装 ───
a1b2c3d spec(42): tasks 完了
f4e5d6c spec(42): design 完了
7a8b9c0 spec(42): requirements 完了
```

## コマンドの責務

| コマンド | 責務 |
| --- | --- |
| `/create-spec 42` | **何を作るか定義する** — issue から spec（要件/設計/タスク）を作成し commit |
| `/git-workflow 42` | **作ったものを出荷する** — spec 削除・PRをspecから自動生成 |

## ファイル構成

```
.
├── spec/                     # feature ブランチに commit される
│   └── <slug>/
│       ├── requirements.md   # 要件定義（ユーザーが回答）
│       ├── design.md         # 設計（Claude が提案）
│       └── tasks.md          # タスク分解（Claude が提案）
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── feature.md
│   │   ├── bug.md
│   │   └── refactor.md
│   └── PULL_REQUEST_TEMPLATE.md
└── .claude/commands/
    ├── create-spec.md        # /create-spec：仕様定義
    └── git-workflow.md       # /git-workflow：出荷（PR作成）
```
