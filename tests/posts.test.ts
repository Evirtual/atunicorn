import { describe, expect, test } from 'vitest'

import { cloudinaryFeedUrl, cloudinaryFitUrl, cloudinarySquareUrl, isCloudinaryUrl } from '@/lib/images'
import { filterPosts, flattenPosts, matchesSearch, postsByAuthor } from '@/lib/posts'
import type { Post } from '@/lib/types'

const post = (over: Partial<Post> = {}): Post => ({
  id: 1,
  userId: 'u1',
  username: 'livingcell',
  url: 'https://res.cloudinary.com/demo/image/upload/cat.jpg',
  desc: 'two cats asleep',
  nsfw: false,
  updated: 1,
  ...over
})

describe('search', () => {
  test('matches on username or description, case-insensitively', () => {
    expect(matchesSearch(post(), 'CELL')).toBe(true)
    expect(matchesSearch(post(), 'cats')).toBe(true)
    expect(matchesSearch(post(), 'dogs')).toBe(false)
  })

  test('an empty or whitespace query matches everything', () => {
    expect(matchesSearch(post(), '')).toBe(true)
    expect(matchesSearch(post(), '   ')).toBe(true)
  })

  test('filterPosts copes with posts not having loaded yet', () => {
    expect(filterPosts(null, 'cats')).toEqual([])
  })

  test('a post with no description is still searchable by author', () => {
    const bare = post({ desc: '' })
    expect(matchesSearch(bare, 'livingcell')).toBe(true)
    expect(matchesSearch(bare, 'cats')).toBe(false)
  })
})

describe('postsByAuthor', () => {
  test('keeps only that author, and nothing when there is no id', () => {
    const posts = [post({ id: 1 }), post({ id: 2, userId: 'u2' })]

    expect(postsByAuthor(posts, 'u1').map(item => item.id)).toEqual([1])
    expect(postsByAuthor(posts, null)).toEqual([])
  })
})

describe('flattenPosts', () => {
  test('flattens the two-level tree, newest first', () => {
    const flat = flattenPosts({
      u1: { '1': post({ id: 1 }), '3': post({ id: 3 }) },
      u2: { '2': post({ id: 2, userId: 'u2' }) }
    })

    expect(flat.map(item => item.id)).toEqual([3, 2, 1])
  })

  test('an empty database is an empty list, not null', () => {
    expect(flattenPosts(null)).toEqual([])
  })
})

describe('cloudinary urls', () => {
  const source = 'https://res.cloudinary.com/demo/image/upload/v1/cat.jpg'

  test('square crops, fit limits', () => {
    expect(cloudinarySquareUrl(source, 128)).toContain('c_fill,w_128,h_128')
    expect(cloudinaryFitUrl(source, 1200)).toContain('c_limit,w_1200,h_1200')
  })

  test('the feed fits GIFs instead of cropping them', () => {
    const gif = 'https://res.cloudinary.com/demo/image/upload/v1/party.gif'

    expect(cloudinaryFeedUrl(gif, 760)).toContain('c_limit')
    expect(cloudinaryFeedUrl(source, 760)).toContain('c_fill')
  })

  test('anything that is not a Cloudinary URL is left alone', () => {
    expect(cloudinarySquareUrl('/static/unilogo.gif', 96)).toBe('/static/unilogo.gif')
    expect(cloudinarySquareUrl(undefined, 96)).toBe('')
    expect(isCloudinaryUrl('/static/unilogo.gif')).toBe(false)
    expect(isCloudinaryUrl(source)).toBe(true)
  })
})
