import Koa from 'koa'
import Router from '@koa/router'
import cors from '@koa/cors'
import bodyParser from 'koa-bodyparser'
import serve from 'koa-static'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, nowIso } from './db.js'
import { seedIfNeeded } from './seed.js'
import { authOptional, authRequired, signToken } from './auth.js'
import { getUser, publicUser, serializeGathering, listMessages } from './serialize.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 3780)

seedIfNeeded()

const app = new Koa()
const router = new Router({ prefix: '/api' })

app.use(cors())
app.use(bodyParser())
app.use(serve(path.join(__dirname, '..', '..', 'frontend', 'src')))
app.use(async (ctx, next) => {
  try {
    await next()
  } catch (err) {
    console.error(err)
    ctx.status = err.status || 500
    ctx.body = { error: err.message || '服务开小差了' }
  }
})

function requireFields(body, fields) {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      const error = new Error(`请填写${field}`)
      error.status = 400
      throw error
    }
  }
}

router.get('/health', (ctx) => {
  ctx.body = { ok: true, name: '暖桌', time: nowIso() }
})

router.get('/meta', (ctx) => {
  ctx.body = {
    name: '暖桌',
    slogan: '附近有人，正好一起吃饭',
    city: '上海',
    district: '静安',
    cuisines: ['火锅', '烧烤', '日料', '家常', '咖啡', '夜宵', '早午餐'],
    demoUsers: db.prepare('SELECT id, nickname, avatar FROM users ORDER BY id').all(),
  }
})

router.post('/auth/demo', (ctx) => {
  const { userId, nickname } = ctx.request.body || {}
  let user
  if (userId) {
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(userId))
  }
  if (!user && nickname) {
    const name = String(nickname).trim().slice(0, 12)
    if (!name) {
      ctx.status = 400
      ctx.body = { error: '请填写昵称' }
      return
    }
    const result = db.prepare(`
      INSERT INTO users (nickname, avatar, bio, city, district, tastes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, '/static/img/avatar-nuan.jpg', '刚来暖桌，想找人一起吃饭。', '上海', '静安', JSON.stringify(['家常']), nowIso())
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid))
  }
  if (!user) {
    user = db.prepare('SELECT * FROM users WHERE id = 1').get()
  }
  ctx.body = { token: signToken(user), user: publicUser(user) }
})

router.get('/auth/me', authRequired(), (ctx) => {
  const user = getUser(ctx.state.userId)
  if (!user) {
    ctx.status = 401
    ctx.body = { error: '登录已失效' }
    return
  }
  ctx.body = { user }
})

router.patch('/auth/me', authRequired(), (ctx) => {
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(ctx.state.userId)
  if (!current) {
    ctx.status = 401
    ctx.body = { error: '登录已失效' }
    return
  }
  const body = ctx.request.body || {}
  const nickname = body.nickname != null ? String(body.nickname).trim().slice(0, 12) : current.nickname
  const bio = body.bio != null ? String(body.bio).trim().slice(0, 80) : current.bio
  const city = body.city != null ? String(body.city).trim().slice(0, 12) : current.city
  const district = body.district != null ? String(body.district).trim().slice(0, 12) : current.district
  const tastes = Array.isArray(body.tastes) ? JSON.stringify(body.tastes.slice(0, 6)) : current.tastes
  if (!nickname) {
    ctx.status = 400
    ctx.body = { error: '昵称不能为空' }
    return
  }
  db.prepare(`
    UPDATE users SET nickname = ?, bio = ?, city = ?, district = ?, tastes = ? WHERE id = ?
  `).run(nickname, bio, city, district, tastes, current.id)
  ctx.body = { user: getUser(current.id) }
})

router.get('/venues', (ctx) => {
  const cuisine = ctx.query.cuisine
  const rows = cuisine
    ? db.prepare('SELECT * FROM venues WHERE cuisine = ? ORDER BY distance_km').all(cuisine)
    : db.prepare('SELECT * FROM venues ORDER BY distance_km').all()
  ctx.body = {
    venues: rows.map((v) => ({
      id: v.id,
      name: v.name,
      cuisine: v.cuisine,
      district: v.district,
      address: v.address,
      distanceKm: v.distance_km,
      cover: v.cover,
    })),
  }
})

router.get('/gatherings', authOptional(), (ctx) => {
  const { cuisine, q, status } = ctx.query
  let sql = 'SELECT * FROM gatherings WHERE 1=1'
  const params = []
  if (cuisine && cuisine !== '全部') {
    sql += ' AND cuisine = ?'
    params.push(cuisine)
  }
  if (q) {
    sql += ' AND (title LIKE ? OR note LIKE ? OR cuisine LIKE ?)'
    params.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }
  sql += ' ORDER BY start_at ASC'
  let rows = db.prepare(sql).all(...params).map((row) => serializeGathering(row, ctx.state.userId))
  if (status) rows = rows.filter((item) => item.status === status)
  else rows = rows.filter((item) => item.status !== 'cancelled')
  ctx.body = { gatherings: rows }
})

router.get('/gatherings/match', authOptional(), (ctx) => {
  const viewer = ctx.state.userId ? getUser(ctx.state.userId) : null
  const tastes = viewer?.tastes || []
  const open = db.prepare('SELECT * FROM gatherings').all()
    .map((row) => serializeGathering(row, ctx.state.userId))
    .filter((item) => item.status === 'recruiting' && !item.joined)
    .sort((a, b) => {
      const tasteScore = (item) => (tastes.includes(item.cuisine) ? 0 : 1)
      if (tasteScore(a) !== tasteScore(b)) return tasteScore(a) - tasteScore(b)
      return a.venue.distanceKm - b.venue.distanceKm
    })
  ctx.body = { gathering: open[0] || null, alternatives: open.slice(1, 4) }
})

router.get('/gatherings/:id', authOptional(), (ctx) => {
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(Number(ctx.params.id))
  if (!row) {
    ctx.status = 404
    ctx.body = { error: '这桌已经找不到了' }
    return
  }
  ctx.body = {
    gathering: serializeGathering(row, ctx.state.userId),
    messages: listMessages(row.id),
  }
})

router.post('/gatherings', authRequired(), (ctx) => {
  const body = ctx.request.body || {}
  requireFields(body, ['title', 'cuisine', 'venueId', 'startAt', 'seats', 'budget'])
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(Number(body.venueId))
  if (!venue) {
    ctx.status = 400
    ctx.body = { error: '请选择吃饭的地方' }
    return
  }
  const seats = Math.min(Math.max(Number(body.seats) || 2, 2), 10)
  const budget = Math.min(Math.max(Number(body.budget) || 50, 10), 500)
  const title = String(body.title).trim().slice(0, 24)
  const note = String(body.note || '').trim().slice(0, 120)
  const startAt = new Date(body.startAt).toISOString()
  const cover = venue.cover
  const result = db.prepare(`
    INSERT INTO gatherings (title, cuisine, venue_id, host_id, start_at, seats, budget, note, cover, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'recruiting', ?)
  `).run(title, body.cuisine, venue.id, ctx.state.userId, startAt, seats, budget, note, cover, nowIso())
  const id = Number(result.lastInsertRowid)
  db.prepare('INSERT INTO members (gathering_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)').run(id, ctx.state.userId, 'host', nowIso())
  db.prepare('INSERT INTO messages (gathering_id, user_id, content, created_at) VALUES (?, ?, ?, ?)').run(id, ctx.state.userId, '我开了这桌，欢迎来一起吃饭。', nowIso())
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(id)
  ctx.body = { gathering: serializeGathering(row, ctx.state.userId) }
})

router.post('/gatherings/:id/join', authRequired(), (ctx) => {
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(Number(ctx.params.id))
  if (!row) {
    ctx.status = 404
    ctx.body = { error: '这桌已经找不到了' }
    return
  }
  const gathering = serializeGathering(row, ctx.state.userId)
  if (gathering.status !== 'recruiting') {
    ctx.status = 400
    ctx.body = { error: gathering.status === 'full' ? '这桌已经坐满了' : '这桌现在不能加入' }
    return
  }
  if (gathering.joined) {
    ctx.body = { gathering }
    return
  }
  db.prepare('INSERT INTO members (gathering_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)').run(row.id, ctx.state.userId, 'guest', nowIso())
  db.prepare('INSERT INTO messages (gathering_id, user_id, content, created_at) VALUES (?, ?, ?, ?)').run(row.id, ctx.state.userId, '我加入这桌啦，到时候见。', nowIso())
  const next = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(row.id)
  ctx.body = { gathering: serializeGathering(next, ctx.state.userId) }
})

router.post('/gatherings/:id/leave', authRequired(), (ctx) => {
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(Number(ctx.params.id))
  if (!row) {
    ctx.status = 404
    ctx.body = { error: '这桌已经找不到了' }
    return
  }
  if (row.host_id === ctx.state.userId) {
    ctx.status = 400
    ctx.body = { error: '发起人请取消这桌，而不是退出' }
    return
  }
  db.prepare('DELETE FROM members WHERE gathering_id = ? AND user_id = ?').run(row.id, ctx.state.userId)
  const next = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(row.id)
  ctx.body = { gathering: serializeGathering(next, ctx.state.userId) }
})

router.post('/gatherings/:id/cancel', authRequired(), (ctx) => {
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(Number(ctx.params.id))
  if (!row) {
    ctx.status = 404
    ctx.body = { error: '这桌已经找不到了' }
    return
  }
  if (row.host_id !== ctx.state.userId) {
    ctx.status = 403
    ctx.body = { error: '只有发起人可以取消' }
    return
  }
  db.prepare('UPDATE gatherings SET status = ? WHERE id = ?').run('cancelled', row.id)
  const next = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(row.id)
  ctx.body = { gathering: serializeGathering(next, ctx.state.userId) }
})

router.post('/gatherings/:id/messages', authRequired(), (ctx) => {
  const row = db.prepare('SELECT * FROM gatherings WHERE id = ?').get(Number(ctx.params.id))
  if (!row) {
    ctx.status = 404
    ctx.body = { error: '这桌已经找不到了' }
    return
  }
  const member = db.prepare('SELECT 1 FROM members WHERE gathering_id = ? AND user_id = ?').get(row.id, ctx.state.userId)
  if (!member) {
    ctx.status = 403
    ctx.body = { error: '加入这桌后才能留言' }
    return
  }
  const content = String(ctx.request.body?.content || '').trim().slice(0, 80)
  if (!content) {
    ctx.status = 400
    ctx.body = { error: '先写一句再发送' }
    return
  }
  db.prepare('INSERT INTO messages (gathering_id, user_id, content, created_at) VALUES (?, ?, ?, ?)').run(row.id, ctx.state.userId, content, nowIso())
  ctx.body = { messages: listMessages(row.id) }
})

router.get('/me/gatherings', authRequired(), (ctx) => {
  const hosted = db.prepare('SELECT * FROM gatherings WHERE host_id = ? ORDER BY start_at DESC').all(ctx.state.userId)
    .map((row) => serializeGathering(row, ctx.state.userId))
  const joined = db.prepare(`
    SELECT g.* FROM gatherings g
    JOIN members m ON m.gathering_id = g.id
    WHERE m.user_id = ? AND g.host_id != ?
    ORDER BY g.start_at DESC
  `).all(ctx.state.userId, ctx.state.userId).map((row) => serializeGathering(row, ctx.state.userId))
  ctx.body = { hosted, joined }
})

router.get('/users/:id', (ctx) => {
  const user = getUser(Number(ctx.params.id))
  if (!user) {
    ctx.status = 404
    ctx.body = { error: '找不到这位饭友' }
    return
  }
  ctx.body = { user }
})

app.use(router.routes())
app.use(router.allowedMethods())

app.listen(PORT, '0.0.0.0', () => {
  console.log(`暖桌 API 已启动 http://127.0.0.1:${PORT}`)
})
