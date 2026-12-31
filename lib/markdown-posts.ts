import fs from 'fs'
import path from 'path'
import { marked } from 'marked'

// Posts written as Markdown files in content/posts/<slug>.md.
// They show on the blog alongside the posts stored in the database.
// Each file starts with front matter:
//
// ---
// title: "Post title"
// excerpt: "One or two sentences for the card"
// category: "Education"
// date: "2026-12-31"
// coverImage: "https://..."   (optional)
// published: true             (optional, defaults to true)
// ---

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

export interface MarkdownPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  category: string
  coverImage: string | null
  published: boolean
  createdAt: Date
  updatedAt: Date
  source: 'markdown'
}

function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: raw }

  const data: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const key = line.slice(0, idx).trim()
    let value = line.slice(idx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key) data[key] = value
  }
  return { data, body: match[2] }
}

function readPostFile(fileName: string): MarkdownPost {
  const slug = fileName.replace(/\.md$/, '')
  const raw = fs.readFileSync(path.join(POSTS_DIR, fileName), 'utf8')
  const { data, body } = parseFrontMatter(raw)
  const date = data.date ? new Date(data.date) : fs.statSync(path.join(POSTS_DIR, fileName)).mtime

  return {
    id: `md-${slug}`,
    title: data.title || slug,
    slug,
    excerpt: data.excerpt || '',
    content: body.trim(),
    category: data.category || 'General',
    coverImage: data.coverImage || null,
    published: data.published !== 'false',
    createdAt: date,
    updatedAt: date,
    source: 'markdown',
  }
}

export function getMarkdownPosts(): MarkdownPost[] {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(readPostFile)
    .filter((post) => post.published)
}

export function getMarkdownPost(slug: string): MarkdownPost | null {
  return getMarkdownPosts().find((post) => post.slug === slug) ?? null
}

export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { gfm: true, async: false }) as string
}
