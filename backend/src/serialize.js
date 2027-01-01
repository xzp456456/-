import { db, parseJson } from './db.js'

export function publicUser(row) {
  if (!row) return null
  return {
    id: row.id,
    nickname: row.nickname,
    avatar: row.avatar,
    bio: row.bio,
    city: row.city,
    district: row.district,
    tastes: parseJson(row.tastes, []),
  }
}

export function getUser(id) {
  return publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id))
}

function memberCount(gatheringId) {
  return db.prepare('SELECT COUNT(*) AS n FROM members WHERE gathering_id = ?').get(gatheringId).n
}

function refreshStatus(gathering) {
  if (gathering.status === 'cancelled' || gathering.status === 'ended') return gathering.status
  const start = new Date(gathering.start_at).getTime()
  if (start < Date.now() - 3 * 3600 * 1000) {
    db.prepare('UPDATE gatherings SET status = ? WHERE id = ?').run('ended', gathering.id)
    return 'ended'
  }
  const n = memberCount(gathering.id)
  const next = n >= gathering.seats ? 'full' : 'recruiting'
  if (next !== gathering.status) {
    db.prepare('UPDATE gatherings SET status = ? WHERE id = ?').run(next, gathering.id)
  }
  return next
}

export function serializeGathering(row, viewerId = null) {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(row.venue_id)
  const host = getUser(row.host_id)
  const members = db.prepare(`
    SELECT u.*, m.role, m.joined_at
    FROM members m JOIN users u ON u.id = m.user_id
    WHERE m.gathering_id = ?
    ORDER BY CASE m.role WHEN 'host' THEN 0 ELSE 1 END, m.joined_at
  `).all(row.id)
  const status = refreshStatus(row)
  const joined = viewerId ? members.some((m) => m.id === viewerId) : false
  return {
    id: row.id,
    title: row.title,
    cuisine: row.cuisine,
    startAt: row.start_at,
    seats: row.seats,
    budget: row.budget,
    note: row.note,
    cover: row.cover,
    status,
    createdAt: row.created_at,
    venue: venue && {
      id: venue.id,
      name: venue.name,
      cuisine: venue.cuisine,
      district: venue.district,
      address: venue.address,
      distanceKm: venue.distance_km,
      cover: venue.cover,
    },
    host,
    members: members.map((m) => ({
      ...publicUser(m),
      role: m.role,
      joinedAt: m.joined_at,
    })),
    memberCount: members.length,
    seatsLeft: Math.max(row.seats - members.length, 0),
    joined,
    isHost: viewerId === row.host_id,
  }
}

export function listMessages(gatheringId) {
  return db.prepare(`
    SELECT m.id, m.content, m.created_at, u.id AS user_id, u.nickname, u.avatar
    FROM messages m JOIN users u ON u.id = m.user_id
    WHERE m.gathering_id = ?
    ORDER BY m.id ASC
  `).all(gatheringId).map((row) => ({
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    user: { id: row.user_id, nickname: row.nickname, avatar: row.avatar },
  }))
}
