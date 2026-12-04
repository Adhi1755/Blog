import type { ContentBlock } from '../data/posts'
import { renderInline, safeUrl, slugifyHeading } from '../utils/markdown'

export default function ArticleBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading':
            return <h2 key={i} id={slugifyHeading(b.text)}>{b.text}</h2>
          case 'paragraph':
            return <p key={i}>{renderInline(b.text)}</p>
          case 'code':
            return (
              <div key={i}>
                <div className="code-lang">{b.language}</div>
                <pre><code>{b.code}</code></pre>
              </div>
            )
          case 'tip':
            return <div key={i} className="callout"><b>Tip · </b>{renderInline(b.text)}</div>
          case 'quote':
            return <blockquote key={i}>{renderInline(b.text)}</blockquote>
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul'
            return <Tag key={i}>{b.items.map((it, n) => <li key={n}>{renderInline(it)}</li>)}</Tag>
          }
          case 'image': {
            const src = safeUrl(b.src, { allowMailto: false })
            if (!src) return null
            return (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={b.alt} loading="lazy" />
                {b.alt && <figcaption>{b.alt}</figcaption>}
              </figure>
            )
          }
        }
      })}
    </div>
  )
}
