import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'nuanzhuo-demo-secret'
const EXPIRES = '30d'

export function signToken(user) {
  return jwt.sign({ uid: user.id, nickname: user.nickname }, SECRET, { expiresIn: EXPIRES })
}

export function readToken(header) {
  if (!header) return null
  const [type, token] = header.split(' ')
  if (type !== 'Bearer' || !token) return null
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

export function authOptional() {
  return async (ctx, next) => {
    const payload = readToken(ctx.get('authorization'))
    ctx.state.userId = payload?.uid || null
    await next()
  }
}

export function authRequired() {
  return async (ctx, next) => {
    const payload = readToken(ctx.get('authorization'))
    if (!payload?.uid) {
      ctx.status = 401
      ctx.body = { error: '请先登录暖桌' }
      return
    }
    ctx.state.userId = payload.uid
    await next()
  }
}
