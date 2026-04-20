// Fix for React 18 + TypeScript 4.x: children prop compatibility
// React 18 removed implicit `children` prop from FC. This causes issues with
// MUI styled components when multiple children are passed.
// We augment the global JSX namespace to allow multiple children.

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react'

declare module 'react' {
  interface DOMAttributes<T> {
    children?: React.ReactNode
  }
  interface HTMLAttributes<T> {
    children?: React.ReactNode
  }
  interface SVGProps<T> {
    children?: React.ReactNode
  }
}
