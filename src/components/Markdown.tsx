import MarkdownToJsx from 'markdown-to-jsx'

interface MarkdownProps {
  children: string
  /** The site's own about page centres its copy; a profile's does not. */
  centered?: boolean
  className?: string
}

/**
 * Styling lives in `.prose-unicorn` in globals.css rather than in per-tag
 * overrides here, so user-written Markdown follows the theme like everything
 * else.
 */
export const Markdown = ({ children, centered, className }: MarkdownProps) => (
  <div
    className={['prose-unicorn', centered ? 'prose-unicorn--centered' : '', className]
      .filter(Boolean)
      .join(' ')}
  >
    <MarkdownToJsx options={{ forceBlock: true }}>{children}</MarkdownToJsx>
  </div>
)

export default Markdown
