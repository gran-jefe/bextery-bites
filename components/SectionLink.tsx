import type { AnchorHTMLAttributes } from 'react'
import Link from 'next/link'

/**
 * A link that may point at a homepage section. Section links ("/#clinical") are plain anchors so the
 * browser fires `hashchange`, which the menu listens to; next/link changes the hash silently.
 */
export function SectionLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return href.startsWith('/#') ? <a href={href} {...props} /> : <Link href={href} {...props} />
}
