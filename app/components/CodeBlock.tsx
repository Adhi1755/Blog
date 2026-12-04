'use client'

import { useState } from 'react'

export default function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch { /* clipboard unavailable (insecure context) */ }
  }

  return (
    <div className="term">
      <div className="term-bar">
        <i /><i /><i />
        <span>{language}</span>
        <button type="button" onClick={copy} aria-label="Copy code to clipboard">{copied ? 'copied ✓' : 'copy'}</button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  )
}
