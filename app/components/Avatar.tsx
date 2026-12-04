import { colorFor, initialsOf } from '../utils/author'

export default function Avatar({ name, large }: { name: string; large?: boolean }) {
  return (
    <span className={`avatar${large ? ' avatar-lg' : ''}`} style={{ background: colorFor(name) }} aria-hidden="true">
      {initialsOf(name)}
    </span>
  )
}
