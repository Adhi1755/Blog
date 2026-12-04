import Link from 'next/link'
import type { Post } from '../data/posts'
import Avatar from './Avatar'
import BookmarkButton from './BookmarkButton'
import { colorFor } from '../utils/author'

export function Thumb({ post }: { post: Post }) {
  return (
    <div className="thumb">
      {post.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.thumbnail} alt="" loading="lazy" />
      ) : (
        <div className="thumb-fallback" style={{ background: `linear-gradient(135deg, ${colorFor(post.category)}, ${colorFor(post.title)})` }}>
          {post.category.charAt(0)}
        </div>
      )}
    </div>
  )
}

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="post-card">
      <Thumb post={post} />
      <div className="body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="badge">{post.category}</span>
          <span className="above"><BookmarkButton slug={post.slug} /></span>
        </div>
        <h3>
          <Link href={`/blog/${post.slug}`} className="stretched">{post.title}</Link>
        </h3>
        <p className="muted" style={{ fontSize: 15, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {post.excerpt}
        </p>
        <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }} className="faint">
          <Avatar name={post.author.name} />
          <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>{post.author.name}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
          <span style={{ marginLeft: 'auto' }}>♥ {post.likes ?? 0}</span>
        </div>
      </div>
    </article>
  )
}
