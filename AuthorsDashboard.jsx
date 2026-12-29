import React, { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Award, BookOpen, Search, Star, Users } from 'lucide-react'
import authorWomanOne from './src/assets/images/author_woman_one_1798534523002.jpg'
import authorWomanTwo from './src/assets/images/author_woman_two_1798534525075.jpg'
import authorWomanThree from './src/assets/images/author_woman_three_1798534525343.jpg'
import authorManOne from './src/assets/images/author_man_one_1798534523394.jpg'
import authorManTwo from './src/assets/images/author_man_two_1798534525440.jpg'
import authorManThree from './src/assets/images/author_man_three_1798534524678.jpg'

const money = n => '₹' + Number(n).toLocaleString('en-IN')

const FEMALE_PORTRAITS = [authorWomanOne, authorWomanTwo, authorWomanThree]
const MALE_PORTRAITS = [authorManOne, authorManTwo, authorManThree]
const ALL_PORTRAITS = [
  authorWomanOne, authorManOne, authorWomanTwo,
  authorManTwo, authorWomanThree, authorManThree,
]

const FEMALE_FIRST_NAMES = new Set([
  'ananya', 'clara', 'elena', 'grace', 'ira', 'kavya', 'meera', 'priya',
  'sana', 'tara', 'zoya', 'nadia', 'lila', 'hana', 'rhea', 'sonia',
  'maya', 'aisha', 'sofia', 'mira', 'leela', 'nisha', 'mina',
])

const MALE_FIRST_NAMES = new Set([
  'aarav', 'dev', 'farhan', 'harish', 'julian', 'liam', 'noah', 'rohan',
  'vikram', 'arjun', 'omar', 'kabir', 'nikhil', 'ethan', 'daniel', 'siddharth',
  'matt', 'alex', 'ari', 'jon', 'sam',
])

function hashName(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return hash
}

function getAuthorPhoto(name) {
  const cleaned = name.replace(/^dr\.?\s+/i, '').trim()
  const first = cleaned.split(/\s+/)[0]?.toLowerCase() || ''
  const idx = hashName(name)
  if (FEMALE_FIRST_NAMES.has(first)) return FEMALE_PORTRAITS[idx % FEMALE_PORTRAITS.length]
  if (MALE_FIRST_NAMES.has(first)) return MALE_PORTRAITS[idx % MALE_PORTRAITS.length]
  return ALL_PORTRAITS[idx % ALL_PORTRAITS.length]
}

function AuthorAvatar({ name, large = false }) {
  const [failed, setFailed] = useState(false)
  const photo = getAuthorPhoto(name)
  const initial = (name.replace(/^dr\.?\s+/i, '').trim()[0] || 'A').toUpperCase()
  return (
    <div className={`author-avatar ${large ? 'large' : ''}`}>
      {!failed ? (
        <img
          src={photo}
          alt={`${name} profile photo`}
          className="author-avatar-img"
          loading={large ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  )
}

export default function AuthorsDashboard({
  books,
  Card,
  Cover,
  owned,
  onSelectBook,
  onReadBook,
  onBuyBook,
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('rating')
  const [selectedAuthorName, setSelectedAuthorName] = useState(null)
  const [visibleCount, setVisibleCount] = useState(24)

  const authors = useMemo(() => {
    const map = new Map()
    for (const book of books) {
      if (!map.has(book.author)) {
        map.set(book.author, {
          name: book.author,
          books: [],
          categories: new Set(),
          genres: new Set(),
          ratingSum: 0,
        })
      }
      const entry = map.get(book.author)
      entry.books.push(book)
      entry.categories.add(book.category)
      entry.genres.add(book.genre)
      entry.ratingSum += Number(book.rating || 0)
    }

    const list = []
    for (const entry of map.values()) {
      const sortedBooks = [...entry.books].sort(
        (a, b) => b.rating - a.rating || Number(b.trending) - Number(a.trending) || a.price - b.price
      )
      const count = sortedBooks.length
      const avgRating = Number((entry.ratingSum / count).toFixed(2))
      const topBook = sortedBooks[0]
      list.push({
        name: entry.name,
        books: sortedBooks,
        topBook,
        count,
        avgRating,
        bestRating: topBook.rating,
        categories: Array.from(entry.categories),
        genres: Array.from(entry.genres),
        primaryGenre: topBook.genre,
        primaryCategory: topBook.category,
      })
    }
    return list
  }, [books])

  const topSpotlights = useMemo(
    () =>
      [...authors]
        .sort((a, b) => b.count - a.count || b.avgRating - a.avgRating || b.bestRating - a.bestRating)
        .slice(0, 4),
    [authors]
  )

  const highestRatedAuthor = useMemo(
    () =>
      [...authors].sort((a, b) => b.avgRating - a.avgRating || b.count - a.count)[0] || null,
    [authors]
  )

  const topRatedBooksCount = useMemo(
    () => books.filter(b => b.rating >= 4.8).length,
    [books]
  )

  const filteredAuthors = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = authors.filter(a => {
      if (category !== 'All' && !a.categories.includes(category)) return false
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        a.genres.some(g => g.toLowerCase().includes(q)) ||
        a.books.some(b => b.title.toLowerCase().includes(q))
      )
    })

    if (sortBy === 'books') {
      return [...base].sort((a, b) => b.count - a.count || b.avgRating - a.avgRating || a.name.localeCompare(b.name))
    }
    if (sortBy === 'name') {
      return [...base].sort((a, b) => a.name.localeCompare(b.name))
    }
    return [...base].sort((a, b) => b.avgRating - a.avgRating || b.count - a.count || a.name.localeCompare(b.name))
  }, [authors, category, search, sortBy])

  useEffect(() => {
    setVisibleCount(24)
  }, [category, search, sortBy])

  const selectedAuthor = selectedAuthorName
    ? authors.find(a => a.name === selectedAuthorName) || null
    : null

  if (selectedAuthor) {
    const best = selectedAuthor.topBook
    const ownsBest = owned.includes(best.id)
    return (
      <section className="content-section authors-page">
        <button className="back-link" onClick={() => setSelectedAuthorName(null)}>
          ← Back to authors dashboard
        </button>

        <div className="author-hero panel">
          <div className="author-hero-id">
            <AuthorAvatar name={selectedAuthor.name} large />
            <div>
              <span className="eyebrow">AUTHOR COLLECTION</span>
              <h1>{selectedAuthor.name}</h1>
              <p className="muted">
                {selectedAuthor.genres.join(' · ')}
              </p>
              <div className="author-hero-stats">
                <span><BookOpen size={14} /> <b>{selectedAuthor.count}</b> {selectedAuthor.count === 1 ? 'book' : 'books'}</span>
                <span><Star size={14} fill="#e5a642" color="#e5a642" /> <b>{selectedAuthor.avgRating.toFixed(2)}</b> avg rating</span>
                <span><Award size={14} /> Top rated <b>{selectedAuthor.bestRating}</b></span>
              </div>
            </div>
          </div>

          <div className="author-best-pick">
            <div className="author-best-cover" onClick={() => onSelectBook(best)}>
              <Cover book={best} />
            </div>
            <div className="author-best-copy">
              <span className="eyebrow">BEST RATED PICK</span>
              <h3>{best.title}</h3>
              <p className="muted">{best.description}</p>
              <div className="author-best-meta">
                <span><Star size={13} fill="#e5a642" color="#e5a642" /> {best.rating}</span>
                <b>{money(best.price)}</b>
              </div>
              <div className="author-best-actions">
                <button
                  className="primary-btn"
                  onClick={() => (ownsBest ? onReadBook(best) : onBuyBook(best))}
                >
                  {ownsBest ? 'Read now' : 'Buy now'} <ArrowRight size={14} />
                </button>
                <button className="outline-btn" onClick={() => onSelectBook(best)}>
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="section-title author-books-head">
          <div>
            <span className="eyebrow">RANKED BY READER RATING</span>
            <h2>Best collection by {selectedAuthor.name}</h2>
          </div>
          <span className="result-count">{selectedAuthor.count} {selectedAuthor.count === 1 ? 'title' : 'titles'}</span>
        </div>

        <div className="book-grid">
          {selectedAuthor.books.map(book => (
            <Card book={book} key={book.id} />
          ))}
        </div>
      </section>
    )
  }

  const visibleAuthors = filteredAuthors.slice(0, visibleCount)

  return (
    <section className="content-section authors-page">
      <div className="section-title">
        <div>
          <span className="eyebrow">CURATED CREATORS</span>
          <h2>Authors &amp; Best Collections</h2>
          <p className="muted">Explore top-rated authors and jump straight into each writer&apos;s strongest titles.</p>
        </div>
      </div>

      <div className="metric-grid author-metrics">
        <div className="metric-card">
          <div><Users size={18} /></div>
          <b>{authors.length.toLocaleString()}</b>
          <span>Featured authors</span>
        </div>
        <div className="metric-card">
          <div><Award size={18} /></div>
          <b>{highestRatedAuthor ? highestRatedAuthor.avgRating.toFixed(1) : '—'}</b>
          <span>{highestRatedAuthor ? `Top avg · ${highestRatedAuthor.name}` : 'Highest avg'}</span>
        </div>
        <div className="metric-card">
          <div><Star size={18} /></div>
          <b>{topRatedBooksCount.toLocaleString()}</b>
          <span>Books rated 4.8+</span>
        </div>
        <div className="metric-card">
          <div><BookOpen size={18} /></div>
          <b>{books.length.toLocaleString()}</b>
          <span>Total titles</span>
        </div>
      </div>

      <div className="section-title author-subhead">
        <div>
          <span className="eyebrow">SPOTLIGHT</span>
          <h3>Most collected authors</h3>
        </div>
      </div>

      <div className="spotlight-grid">
        {topSpotlights.map(author => (
          <div
            className="spotlight-card"
            key={author.name}
            onClick={() => setSelectedAuthorName(author.name)}
            role="button"
            tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setSelectedAuthorName(author.name) }}
          >
            <div className="spotlight-top">
              <AuthorAvatar name={author.name} />
              <div className="spotlight-meta">
                <b>{author.name}</b>
                <small>{author.primaryGenre}</small>
              </div>
              <span className="author-rating-badge">
                <Star size={11} fill="#e5a642" color="#e5a642" /> {author.avgRating.toFixed(1)}
              </span>
            </div>
            <div className="spotlight-covers">
              {author.books.slice(0, 3).map(book => (
                <div className="mini-cover-wrap" key={book.id} title={book.title}>
                  <Cover book={book} />
                </div>
              ))}
            </div>
            <div className="spotlight-foot">
              <span>{author.count} books · Best: <b>{author.topBook.title}</b></span>
              <ArrowRight size={14} />
            </div>
          </div>
        ))}
      </div>

      <div className="filter-row author-filter-row">
        <div className="author-search">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search authors, genres, or book titles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {['All', 'Fiction', 'Nonfiction', 'Other'].map(c => (
            <button
              key={c}
              className={category === c ? 'selected' : ''}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="rating">Highest rated</option>
          <option value="books">Most books</option>
          <option value="name">Name (A–Z)</option>
        </select>
        <span className="result-count">
          {filteredAuthors.length > visibleCount
            ? `Showing ${visibleAuthors.length} of ${filteredAuthors.length}`
            : `${filteredAuthors.length} authors`}
        </span>
      </div>

      <div className="authors-grid">
        {visibleAuthors.map(author => (
          <article className="author-card" key={author.name}>
            <div className="author-card-head">
              <AuthorAvatar name={author.name} />
              <div className="author-card-info">
                <h3>{author.name}</h3>
                <p className="muted">{author.genres.slice(0, 2).join(' · ')}</p>
              </div>
              <span className="author-rating-badge">
                <Star size={11} fill="#e5a642" color="#e5a642" /> {author.avgRating.toFixed(1)}
              </span>
            </div>

            <div className="author-top-book" onClick={() => onSelectBook(author.topBook)}>
              <div className="top-book-cover">
                <Cover book={author.topBook} />
              </div>
              <div className="top-book-copy">
                <span className="eyebrow">BEST PICK</span>
                <b>{author.topBook.title}</b>
                <small>{money(author.topBook.price)} · {author.count} {author.count === 1 ? 'title' : 'titles'}</small>
              </div>
            </div>

            <button
              className="add-btn"
              onClick={() => setSelectedAuthorName(author.name)}
            >
              View best collection <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>

      {filteredAuthors.length > visibleCount && (
        <div className="load-more-wrap">
          <button className="outline-btn" onClick={() => setVisibleCount(c => c + 24)}>
            Load more authors ({filteredAuthors.length - visibleCount} remaining) <ArrowRight size={15} />
          </button>
        </div>
      )}

      {filteredAuthors.length === 0 && (
        <div className="empty-state">
          <Users size={28} />
          <h3>No matching authors found</h3>
          <p>Try clearing your search or switching category tabs.</p>
        </div>
      )}
    </section>
  )
}
