import React from 'react'
import type { ContentBlock } from '../data/posts'

const BULLET = /^\s*[-*]\s+/
const ORDERED = /^\s*\d+[.)]\s+/
const IMAGE = /^!\[(.*?)\]\((\S+?)\)\s*$/

/** Only allow URL schemes that cannot execute script. */
export function safeUrl(url: string, { allowMailto = true } = {}): string | null {
  const u = url.trim()
  if (u.startsWith('/') || u.startsWith('#')) return u
  if (/^https?:\/\//i.test(u)) return u
  if (allowMailto && /^mailto:/i.test(u)) return u
  return null
}

// Parses full string content into structured ContentBlock[]
export function parseMarkdownToBlocks(markdown: string): ContentBlock[] {
  if (!markdown) return []

  const blocks: ContentBlock[] = []
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')

  let inCodeBlock = false
  let codeBuffer: string[] = []
  let codeLang = 'text'
  let paragraph: string[] = []

  function flushParagraph() {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraph.join('\n') })
      paragraph = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    if (inCodeBlock) {
      if (line.trim().startsWith('```')) {
        blocks.push({ type: 'code', language: codeLang, code: codeBuffer.join('\n') })
        inCodeBlock = false
        codeBuffer = []
      } else {
        codeBuffer.push(line)
      }
      continue
    }

    if (line.trim().startsWith('```')) {
      flushParagraph()
      inCodeBlock = true
      codeLang = line.trim().slice(3).trim() || 'text'
      continue
    }

    if (line.trim() === '') { flushParagraph(); continue }

    const heading = line.match(/^(#{1,6})\s+(.*)/)
    if (heading) { flushParagraph(); blocks.push({ type: 'heading', text: heading[2].trim() }); continue }

    const image = line.trim().match(IMAGE)
    if (image) { flushParagraph(); blocks.push({ type: 'image', alt: image[1], src: image[2] }); continue }

    const tip = line.match(/^>\s*tip:\s*(.*)/i)
    if (tip) { flushParagraph(); blocks.push({ type: 'tip', text: tip[1].trim() }); continue }

    const quote = line.match(/^>\s?(.*)/)
    if (quote) {
      flushParagraph()
      const parts = [quote[1]]
      while (i + 1 < lines.length && /^>\s?/.test(lines[i + 1]) && !/^>\s*tip:/i.test(lines[i + 1])) {
        parts.push(lines[++i].replace(/^>\s?/, ''))
      }
      blocks.push({ type: 'quote', text: parts.join('\n').trim() })
      continue
    }

    const listRe = BULLET.test(line) ? BULLET : ORDERED.test(line) ? ORDERED : null
    if (listRe) {
      flushParagraph()
      const items = [line.replace(listRe, '').trim()]
      while (i + 1 < lines.length && listRe.test(lines[i + 1])) {
        items.push(lines[++i].replace(listRe, '').trim())
      }
      blocks.push({ type: 'list', items, ordered: listRe === ORDERED || undefined })
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  if (inCodeBlock) blocks.push({ type: 'code', language: codeLang, code: codeBuffer.join('\n') })
  return blocks
}

/** Inverse of parseMarkdownToBlocks — lets the editor re-open an existing post without losing structure. */
export function blocksToMarkdown(blocks: ContentBlock[] | undefined): string {
  if (!blocks) return ''
  return blocks
    .map((b): string => {
      switch (b.type) {
        case 'paragraph': return b.text
        case 'heading': return `## ${b.text}`
        case 'code': return '```' + (b.language === 'text' ? '' : b.language) + '\n' + b.code + '\n```'
        case 'tip': return `> tip: ${b.text}`
        case 'quote': return b.text.split('\n').map(l => `> ${l}`).join('\n')
        case 'image': return `![${b.alt}](${b.src})`
        case 'list': return b.items.map((it, n) => (b.ordered ? `${n + 1}. ${it}` : `- ${it}`)).join('\n')
      }
    })
    .join('\n\n')
}

export function slugifyHeading(text: string): string {
  return text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
}

export function countWords(text: string): number {
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

// Parses inline markdown inside a string into React nodes
export function renderInline(text: string | undefined): React.ReactNode {
  if (!text) return null

  const regex = /(\*\*[^*]+\*\*|(?<![\w])_[^_]+_(?![\w])|`[^`]+`|\[[^\]]*\]\((?:[^()]|\([^()]*\))*\))/g
  return text.split(regex).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.length > 2 && part.startsWith('_') && part.endsWith('_')) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
      return <code key={i}>{part.slice(1, -1)}</code>
    }
    const link = part.match(/^\[([^\]]*)\]\(((?:[^()]|\([^()]*\))*)\)$/)
    if (link) {
      const href = safeUrl(link[2])
      if (!href) return <React.Fragment key={i}>{link[1]}</React.Fragment>
      const external = /^https?:/i.test(href)
      return (
        <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </a>
      )
    }
    return <React.Fragment key={i}>{part}</React.Fragment>
  })
}
