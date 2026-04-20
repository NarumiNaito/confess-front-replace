// @ts-check
import tseslint from 'typescript-eslint'
import reactPlugin from 'eslint-plugin-react'
import reactHooksPlugin from 'eslint-plugin-react-hooks'
import jsxA11yPlugin from 'eslint-plugin-jsx-a11y'
import importPlugin from 'eslint-plugin-import'

export default tseslint.config(
  {
    ignores: ['node_modules', '.next', 'dist', 'build', '*.config.js'],
  },
  {
    extends: [...tseslint.configs.recommended],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'jsx-a11y': jsxA11yPlugin,
      import: importPlugin,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      // ----------------------------------------------------------------
      // Skill 16 / 18 / 23: Hooks・クリーンアップ・副作用
      // ----------------------------------------------------------------
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // ----------------------------------------------------------------
      // Skill 21: 型安全
      // ----------------------------------------------------------------
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // import type を強制（バンドルサイズ削減）
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      // as による型キャストを警告
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // ----------------------------------------------------------------
      // Skill 27: セキュリティ
      // ----------------------------------------------------------------
      'no-restricted-syntax': [
        'warn',
        // dangerouslySetInnerHTML は DOMPurify でサニタイズ必須
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message:
            '[Skill 27] dangerouslySetInnerHTML は XSS の原因になります。DOMPurify でサニタイズしてください。',
        },
        // localStorage は型安全なラッパー経由で使う
        {
          selector:
            "CallExpression[callee.object.name='localStorage'][callee.property.name='setItem']",
          message:
            '[Skill 29] localStorage は型安全なラッパー経由で使ってください。',
        },
        // target="_blank" には rel="noopener noreferrer" が必要（jsx-a11y でも検知）
        {
          selector:
            'JSXOpeningElement[name.name="a"] > JSXAttribute[name.name="target"][value.value="_blank"]:not(:has(~ JSXAttribute[name.name="rel"]))',
          message:
            '[Skill 27] target="_blank" には rel="noopener noreferrer" を付けてください。',
        },
      ],

      // ----------------------------------------------------------------
      // Skill 17 / 18: 命名・バグ防止
      // ----------------------------------------------------------------
      // 配列の index を key に使わない
      'react/no-array-index-key': 'warn',
      // ?? を優先（|| は 0/false/'' も弾く）
      '@typescript-eslint/prefer-nullish-coalescing': 'warn',
      // 不要な Optional chaining を防止
      '@typescript-eslint/no-unnecessary-condition': 'warn',

      // ----------------------------------------------------------------
      // Skill 29: コード品質
      // ----------------------------------------------------------------
      'no-console': 'warn',
      'no-debugger': 'error',
      // prop-types は TypeScript で代替
      'react/prop-types': 'off',

      // ----------------------------------------------------------------
      // Skill 29 / 30: import 整列
      // ----------------------------------------------------------------
      'import/order': [
        'warn',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'object', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-duplicates': 'error',
    },
  },
  // Skill 29: アクセシビリティ
  {
    plugins: { 'jsx-a11y': jsxA11yPlugin },
    rules: jsxA11yPlugin.configs.recommended.rules,
  },
)
