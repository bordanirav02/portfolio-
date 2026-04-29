import { useState, useEffect } from 'react'

const GITHUB_USERNAME = 'bordanirav02'
const GITHUB_API = 'https://api.github.com'
const STATS_CACHE_KEY = 'nirav_github_stats_cache'
const STATS_TTL = 1000 * 60 * 15 // 15 minutes

export interface GitHubStats {
  publicRepos: number
  followers: number
  following: number
  totalStars: number
  topLanguage: string
  lastCommitDate: string
  avatarUrl: string
  bio: string
  location: string
}

const DEFAULT_STATS: GitHubStats = {
  publicRepos: 0,
  followers: 0,
  following: 0,
  totalStars: 0,
  topLanguage: 'TypeScript',
  lastCommitDate: '',
  avatarUrl: '',
  bio: 'Full Stack & AI/ML Engineer',
  location: 'New York, USA',
}

export function useGitHubStats() {
  const [stats, setStats] = useState<GitHubStats>(DEFAULT_STATS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const cached = sessionStorage.getItem(STATS_CACHE_KEY)
        if (cached) {
          const parsed = JSON.parse(cached) as { data: GitHubStats; timestamp: number }
          if (Date.now() - parsed.timestamp < STATS_TTL) {
            setStats(parsed.data)
            setLoading(false)
            return
          }
        }
      } catch {
        // ignore
      }

      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github.v3+json',
        }
        const token = import.meta.env.VITE_GITHUB_TOKEN as string | undefined
        if (token) headers['Authorization'] = `token ${token}`

        const [userRes, reposRes] = await Promise.all([
          fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`, { headers }),
          fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&type=public`, { headers }),
        ])

        if (!userRes.ok || !reposRes.ok) throw new Error('GitHub API error')

        const user = await userRes.json() as {
          public_repos: number
          followers: number
          following: number
          avatar_url: string
          bio: string | null
          location: string | null
        }

        const repos = await reposRes.json() as Array<{
          stargazers_count: number
          language: string | null
          updated_at: string
          fork: boolean
        }>

        const nonForks = repos.filter((r) => !r.fork)
        const totalStars = nonForks.reduce((sum, r) => sum + r.stargazers_count, 0)

        // Count languages
        const langCount: Record<string, number> = {}
        nonForks.forEach((r) => {
          if (r.language) langCount[r.language] = (langCount[r.language] ?? 0) + 1
        })
        const topLanguage = Object.entries(langCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'TypeScript'

        const lastCommitDate = nonForks.length > 0
          ? new Date(nonForks.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0].updated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          : ''

        const result: GitHubStats = {
          publicRepos: user.public_repos,
          followers: user.followers,
          following: user.following,
          totalStars,
          topLanguage,
          lastCommitDate,
          avatarUrl: user.avatar_url,
          bio: user.bio ?? 'Full Stack & AI/ML Engineer',
          location: user.location ?? 'New York, USA',
        }

        try {
          sessionStorage.setItem(STATS_CACHE_KEY, JSON.stringify({ data: result, timestamp: Date.now() }))
        } catch {
          // ignore
        }

        setStats(result)
      } catch {
        // Silently fall back to defaults
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return { stats, loading }
}

export function timeAgo(dateStr: string): string {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}
