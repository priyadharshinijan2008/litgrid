import express from 'express'
import type { Request, Response, NextFunction } from 'express'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'
import { books } from './books.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const IS_PROD = process.env.NODE_ENV === 'production'

// Read signing secret from environment; fall back to an ephemeral cryptographically random key in memory.
const SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
  ? process.env.SESSION_SECRET
  : crypto.randomBytes(32).toString('hex')
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY?.trim() || ''
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET?.trim() || ''
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID?.trim() || ''
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET?.trim() || ''

type PaymentProvider = 'stripe' | 'razorpay' | 'sandbox'
type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'stripe' | 'razorpay'

interface CatalogBook {
  id: string
  title: string
  author: string
  category: string
  genre: string
  price: number
  rating: number
  description: string
  character: string
  pages: number
  format: string
  cover: string
  trending: boolean
  isbn: string
}

interface StoredUser {
  id: string
  username: string
  displayName: string
  email: string
  passwordHash: string
  passwordSalt: string
  wishlist: string[]
  progress: Record<string, number>
  createdAt: string
}

interface OrderLine {
  bookId: string
  title: string
  author: string
  priceInr: number
}

interface StoredOrder {
  id: string
  userId: string
  items: OrderLine[]
  subtotalInr: number
  taxInr: number
  totalInr: number
  currency: 'INR'
  provider: PaymentProvider
  method: PaymentMethod
  status: 'pending' | 'paid' | 'failed'
  paymentRef: string
  summary: string
  providerOrderId?: string
  createdAt: string
  paidAt?: string
}

interface AuthedRequest extends Request {
  user?: StoredUser
  tokenJti?: string
}

const catalogMap = new Map<string, CatalogBook>()
for (const b of books as CatalogBook[]) {
  catalogMap.set(String(b.id), b)
}

// In-memory stores (passwords are always stored as scrypt hashes with random per-user salts).
const usersById = new Map<string, StoredUser>()
const userIdByUsername = new Map<string, string>()
const ordersById = new Map<string, StoredOrder>()
const revokedTokenIds = new Set<string>()

// Lightweight sliding-window rate limiter for auth endpoints.
const authAttempts = new Map<string, number[]>()
const AUTH_WINDOW_MS = 15 * 60 * 1000
const AUTH_MAX_ATTEMPTS = 30

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (authAttempts.get(ip) || []).filter(ts => now - ts < AUTH_WINDOW_MS)
  recent.push(now)
  authAttempts.set(ip, recent)
  return recent.length > AUTH_MAX_ATTEMPTS
}

function getActiveProvider(): PaymentProvider {
  const validRazorpay =
    /^rzp_(test|live)_[A-Za-z0-9]{8,}$/.test(RAZORPAY_KEY_ID) &&
    RAZORPAY_KEY_SECRET.length >= 16
  if (validRazorpay) return 'razorpay'

  const validStripe = /^(sk|rk)_(test|live)_[A-Za-z0-9]{12,}$/.test(STRIPE_SECRET_KEY)
  if (validStripe) return 'stripe'

  return 'sandbox'
}

function normalizeUsername(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : ''
}

function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,30}$/.test(username)
}

function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return { hash: derived.toString('hex'), salt }
}

function verifyPassword(password: string, storedHashHex: string, saltHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64, { N: 16384, r: 8, p: 1 })
  const expected = Buffer.from(storedHashHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function signToken(userId: string): string {
  const payload = {
    sub: userId,
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

function verifyToken(token: string): { sub: string; jti: string; exp: number } | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  if (!encoded || !sig) return null
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest()
  let receivedSig: Buffer
  try {
    receivedSig = Buffer.from(sig, 'base64url')
  } catch {
    return null
  }
  if (receivedSig.length !== expectedSig.length || !crypto.timingSafeEqual(receivedSig, expectedSig)) {
    return null
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (
      typeof payload?.sub !== 'string' ||
      typeof payload?.jti !== 'string' ||
      typeof payload?.exp !== 'number'
    ) {
      return null
    }
    if (Date.now() > payload.exp || revokedTokenIds.has(payload.jti)) return null
    return { sub: payload.sub, jti: payload.jti, exp: payload.exp }
  } catch {
    return null
  }
}

function getUserOrders(userId: string): StoredOrder[] {
  const list: StoredOrder[] = []
  for (const order of ordersById.values()) {
    if (order.userId === userId) list.push(order)
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function getOwnedBookIds(userId: string): string[] {
  const owned = new Set<string>()
  for (const order of ordersById.values()) {
    if (order.userId === userId && order.status === 'paid') {
      for (const item of order.items) owned.add(item.bookId)
    }
  }
  return Array.from(owned)
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    username: user.username,
    name: user.displayName,
    email: user.email,
    createdAt: user.createdAt,
  }
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' })
    return
  }
  const token = header.slice(7).trim()
  const payload = verifyToken(token)
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' })
    return
  }
  const user = usersById.get(payload.sub)
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' })
    return
  }
  req.user = user
  req.tokenJti = payload.jti
  next()
}

function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay'
  if (/^3[47]/.test(digits)) return 'Amex'
  return 'Card'
}

function isValidLuhn(digits: string): boolean {
  let sum = 0
  let doubleNext = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i])
    if (doubleNext) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    doubleNext = !doubleNext
  }
  return sum % 10 === 0
}

function validateExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  return year > currentYear || (year === currentYear && month >= currentMonth)
}

function verifyStripeSignature(rawBody: Buffer, sigHeader: string | undefined, secret: string): boolean {
  if (!sigHeader || !secret) return false
  const items = sigHeader.split(',').map(part => part.split('='))
  const timestamp = items.find(([k]) => k === 't')?.[1]
  const signatures = items.filter(([k]) => k === 'v1').map(([, v]) => v).filter(Boolean)
  if (!timestamp || signatures.length === 0) return false
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp))
  if (!Number.isFinite(ageSeconds) || ageSeconds > 300) return false
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody.toString('utf8')}`)
    .digest('hex')
  const expectedBuf = Buffer.from(expectedHex, 'hex')
  return signatures.some(sig => {
    try {
      const receivedBuf = Buffer.from(sig, 'hex')
      return receivedBuf.length === expectedBuf.length && crypto.timingSafeEqual(receivedBuf, expectedBuf)
    } catch {
      return false
    }
  })
}

function getSafeBaseOrigin(req: Request): string {
  const protoHeader = req.headers['x-forwarded-proto']
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host
  const proto = typeof protoHeader === 'string' ? protoHeader.split(',')[0].trim() : req.protocol
  const safeProto = proto === 'https' ? 'https' : 'http'
  const host = typeof hostHeader === 'string' ? hostHeader.split(',')[0].trim() : `localhost:${PORT}`
  return `${safeProto}://${host}`
}

async function startServer() {
  const app = express()
  app.set('trust proxy', 1)

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    next()
  })

  // Stripe webhook requires the raw unparsed request body for signature verification.
  app.post('/api/payments/webhook/stripe', express.raw({ type: 'application/json', limit: '200kb' }), (req: Request, res: Response) => {
    if (!STRIPE_WEBHOOK_SECRET) {
      res.status(503).json({ error: 'Stripe webhook secret is not configured.' })
      return
    }
    const sig = req.headers['stripe-signature']
    const valid = verifyStripeSignature(
      req.body as Buffer,
      typeof sig === 'string' ? sig : undefined,
      STRIPE_WEBHOOK_SECRET
    )
    if (!valid) {
      res.status(400).json({ error: 'Invalid webhook signature.' })
      return
    }
    try {
      const event = JSON.parse((req.body as Buffer).toString('utf8'))
      if (event?.type === 'checkout.session.completed') {
        const session = event.data?.object
        const orderId = typeof session?.metadata?.orderId === 'string' ? session.metadata.orderId : ''
        const order = ordersById.get(orderId)
        if (order && order.status === 'pending' && session?.payment_status === 'paid') {
          order.status = 'paid'
          order.paymentRef = String(session.payment_intent || session.id || order.paymentRef)
          order.paidAt = new Date().toISOString()
          order.summary = 'Paid via Stripe'
        }
      }
      res.json({ received: true })
    } catch {
      res.status(400).json({ error: 'Malformed webhook payload.' })
    }
  })

  app.use(express.json({ limit: '100kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Litgrid API' })
  })

  app.get('/api/books', (_req, res) => {
    res.json(books)
  })

  app.get('/api/payments/config', (_req, res) => {
    const provider = getActiveProvider()
    res.json({
      provider,
      currency: 'INR',
      live: provider !== 'sandbox',
      razorpayKeyId: provider === 'razorpay' ? RAZORPAY_KEY_ID : null,
      methods: provider === 'stripe'
        ? ['stripe']
        : provider === 'razorpay'
          ? ['razorpay']
          : ['card', 'upi', 'netbanking'],
    })
  })

  app.post('/api/auth/register', (req: Request, res: Response) => {
    if (isRateLimited(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' })
      return
    }
    const username = normalizeUsername(req.body?.username)
    const displayName = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 60) : ''
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 120) : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!isValidUsername(username)) {
      res.status(400).json({ error: 'Username must be 3–30 characters using letters, numbers, dots, hyphens, or underscores.' })
      return
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' })
      return
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' })
      return
    }
    if (userIdByUsername.has(username)) {
      res.status(409).json({ error: 'That username is already taken. Try another one.' })
      return
    }

    const { hash, salt } = hashPassword(password)
    const id = crypto.randomUUID()
    const user: StoredUser = {
      id,
      username,
      displayName: displayName || username,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      wishlist: [],
      progress: {},
      createdAt: new Date().toISOString(),
    }
    usersById.set(id, user)
    userIdByUsername.set(username, id)

    const token = signToken(id)
    res.status(201).json({
      token,
      user: sanitizeUser(user),
      owned: [],
      wishlist: [],
      progress: {},
      orders: [],
    })
  })

  app.post('/api/auth/login', (req: Request, res: Response) => {
    if (isRateLimited(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes and try again.' })
      return
    }
    const username = normalizeUsername(req.body?.username)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!username || !password) {
      res.status(400).json({ error: 'Please enter both username and password.' })
      return
    }
    const userId = userIdByUsername.get(username)
    const user = userId ? usersById.get(userId) : undefined
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Invalid username or password.' })
      return
    }

    const token = signToken(user.id)
    res.json({
      token,
      user: sanitizeUser(user),
      owned: getOwnedBookIds(user.id),
      wishlist: user.wishlist,
      progress: user.progress,
      orders: getUserOrders(user.id),
    })
  })

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
    if (req.tokenJti) revokedTokenIds.add(req.tokenJti)
    res.json({ ok: true })
  })

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!
    res.json({
      user: sanitizeUser(user),
      owned: getOwnedBookIds(user.id),
      wishlist: user.wishlist,
      progress: user.progress,
      orders: getUserOrders(user.id),
    })
  })

  app.put('/api/library/wishlist', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!
    const rawIds = Array.isArray(req.body?.bookIds) ? req.body.bookIds : []
    const uniqueValid = Array.from(
      new Set(rawIds.filter((id: unknown): id is string => typeof id === 'string' && catalogMap.has(id)))
    )
    user.wishlist = uniqueValid
    res.json({ wishlist: user.wishlist })
  })

  app.put('/api/library/progress', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId : ''
    const rawPct = Number(req.body?.percent)
    if (!catalogMap.has(bookId) || !Number.isFinite(rawPct)) {
      res.status(400).json({ error: 'Invalid reading progress payload.' })
      return
    }
    const ownedSet = new Set(getOwnedBookIds(user.id))
    if (!ownedSet.has(bookId)) {
      res.status(403).json({ error: 'Purchase required to track reading progress.' })
      return
    }
    const clamped = Math.max(0, Math.min(100, Math.round(rawPct)))
    user.progress[bookId] = clamped
    res.json({ bookId, percent: clamped })
  })

  app.get('/api/orders', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ orders: getUserOrders(req.user!.id) })
  })

  app.post('/api/payments/create-order', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.user!
    const rawIds = Array.isArray(req.body?.bookIds) ? req.body.bookIds : []
    const uniqueIds = Array.from(
      new Set(rawIds.filter((id: unknown): id is string => typeof id === 'string' && catalogMap.has(id)))
    )
    if (uniqueIds.length === 0) {
      res.status(400).json({ error: 'Your reading bag has no valid books.' })
      return
    }

    const ownedSet = new Set(getOwnedBookIds(user.id))
    const payableIds = uniqueIds.filter(id => !ownedSet.has(id))
    if (payableIds.length === 0) {
      res.status(400).json({ error: 'You already own the selected book(s).' })
      return
    }

    // Always compute pricing strictly from the server-side catalog.
    const items: OrderLine[] = payableIds.map(id => {
      const book = catalogMap.get(id)!
      return {
        bookId: book.id,
        title: book.title,
        author: book.author,
        priceInr: Number(book.price),
      }
    })
    const subtotalInr = items.reduce((sum, item) => sum + item.priceInr, 0)
    const taxInr = 0
    const totalInr = subtotalInr + taxInr
    const provider = getActiveProvider()
    const orderId = `LG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    const requestedMethod = typeof req.body?.method === 'string' ? req.body.method : 'card'
    const method: PaymentMethod = (['card', 'upi', 'netbanking', 'stripe', 'razorpay'] as const).includes(
      requestedMethod as PaymentMethod
    )
      ? (requestedMethod as PaymentMethod)
      : 'card'

    const order: StoredOrder = {
      id: orderId,
      userId: user.id,
      items,
      subtotalInr,
      taxInr,
      totalInr,
      currency: 'INR',
      provider,
      method,
      status: 'pending',
      paymentRef: '',
      summary: '',
      createdAt: new Date().toISOString(),
    }

    try {
      if (provider === 'razorpay') {
        const authHeader = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64')
        const rpResp = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(totalInr * 100),
            currency: 'INR',
            receipt: orderId,
            notes: { userId: user.id, username: user.username },
          }),
        })
        if (!rpResp.ok) {
          res.status(502).json({ error: 'Could not initialize Razorpay order. Please try again.' })
          return
        }
        const rpData = await rpResp.json() as { id?: string }
        order.providerOrderId = rpData.id
        order.method = 'razorpay'
        ordersById.set(order.id, order)
        res.status(201).json({
          order,
          provider,
          razorpay: {
            keyId: RAZORPAY_KEY_ID,
            orderId: rpData.id,
            amount: Math.round(totalInr * 100),
            currency: 'INR',
          },
        })
        return
      }

      if (provider === 'stripe') {
        const baseOrigin = getSafeBaseOrigin(req)
        const form = new URLSearchParams()
        form.set('mode', 'payment')
        form.set('success_url', `${baseOrigin}/?payment=success&order_id=${encodeURIComponent(order.id)}&session_id={CHECKOUT_SESSION_ID}`)
        form.set('cancel_url', `${baseOrigin}/?payment=cancelled&order_id=${encodeURIComponent(order.id)}`)
        form.set('metadata[orderId]', order.id)
        form.set('metadata[userId]', user.id)
        items.forEach((item, idx) => {
          form.set(`line_items[${idx}][price_data][currency]`, 'inr')
          form.set(`line_items[${idx}][price_data][unit_amount]`, String(Math.round(item.priceInr * 100)))
          form.set(`line_items[${idx}][price_data][product_data][name]`, item.title)
          form.set(`line_items[${idx}][quantity]`, '1')
        })

        const stripeResp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        })
        if (!stripeResp.ok) {
          res.status(502).json({ error: 'Could not initialize Stripe checkout session.' })
          return
        }
        const session = await stripeResp.json() as { id?: string; url?: string }
        order.providerOrderId = session.id
        order.method = 'stripe'
        ordersById.set(order.id, order)
        res.status(201).json({
          order,
          provider,
          checkoutUrl: session.url,
          sessionId: session.id,
        })
        return
      }

      // Sandbox payment mode (no live gateway secret keys configured yet).
      ordersById.set(order.id, order)
      res.status(201).json({ order, provider: 'sandbox' })
    } catch {
      res.status(502).json({ error: 'Payment gateway could not be reached. Please try again.' })
    }
  })

  app.post('/api/payments/verify', requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.user!
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : ''
    const order = ordersById.get(orderId)
    if (!order || order.userId !== user.id) {
      res.status(404).json({ error: 'Order not found.' })
      return
    }
    if (order.status === 'paid') {
      res.json({
        order,
        owned: getOwnedBookIds(user.id),
        orders: getUserOrders(user.id),
      })
      return
    }

    if (order.provider === 'razorpay') {
      const rpOrderId = typeof req.body?.razorpayOrderId === 'string' ? req.body.razorpayOrderId : ''
      const rpPaymentId = typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId : ''
      const rpSignature = typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature : ''
      if (!rpOrderId || !rpPaymentId || !rpSignature || rpOrderId !== order.providerOrderId) {
        res.status(400).json({ error: 'Incomplete Razorpay payment verification details.' })
        return
      }
      const expectedHex = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(`${rpOrderId}|${rpPaymentId}`)
        .digest('hex')
      const expectedBuf = Buffer.from(expectedHex, 'hex')
      let receivedBuf: Buffer
      try {
        receivedBuf = Buffer.from(rpSignature, 'hex')
      } catch {
        res.status(400).json({ error: 'Invalid payment signature.' })
        return
      }
      if (receivedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(receivedBuf, expectedBuf)) {
        order.status = 'failed'
        res.status(400).json({ error: 'Payment signature verification failed.' })
        return
      }
      order.status = 'paid'
      order.paymentRef = rpPaymentId
      order.summary = 'Paid via Razorpay'
      order.paidAt = new Date().toISOString()
    } else if (order.provider === 'stripe') {
      const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : order.providerOrderId || ''
      if (!sessionId || sessionId !== order.providerOrderId) {
        res.status(400).json({ error: 'Invalid Stripe checkout session.' })
        return
      }
      try {
        const resp = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
          headers: { Authorization: `Bearer ${STRIPE_SECRET_KEY}` },
        })
        if (!resp.ok) {
          res.status(502).json({ error: 'Unable to confirm payment status with Stripe.' })
          return
        }
        const session = await resp.json() as {
          payment_status?: string
          payment_intent?: string
          metadata?: { orderId?: string; userId?: string }
        }
        if (
          session.payment_status !== 'paid' ||
          session.metadata?.orderId !== order.id ||
          session.metadata?.userId !== user.id
        ) {
          res.status(402).json({ error: 'Payment has not been completed yet.' })
          return
        }
        order.status = 'paid'
        order.paymentRef = String(session.payment_intent || sessionId)
        order.summary = 'Paid via Stripe'
        order.paidAt = new Date().toISOString()
      } catch {
        res.status(502).json({ error: 'Unable to verify payment with Stripe.' })
        return
      }
    } else {
      // Sandbox payment verification — validate format strictly and never store full card numbers or CVVs.
      const method = typeof req.body?.method === 'string' ? req.body.method : order.method
      if (method === 'card') {
        const holder = typeof req.body?.cardName === 'string' ? req.body.cardName.trim() : ''
        const rawNumber = typeof req.body?.cardNumber === 'string' ? req.body.cardNumber : ''
        const digits = rawNumber.replace(/\D/g, '')
        const expiry = typeof req.body?.expiry === 'string' ? req.body.expiry : ''
        const cvv = typeof req.body?.cvv === 'string' ? req.body.cvv.replace(/\D/g, '') : ''

        if (holder.length < 2) {
          res.status(400).json({ error: 'Please enter the cardholder name.' })
          return
        }
        if (digits.length < 13 || digits.length > 19 || !isValidLuhn(digits)) {
          res.status(400).json({ error: 'Please enter a valid card number.' })
          return
        }
        if (!validateExpiry(expiry)) {
          res.status(400).json({ error: 'Please enter a valid future expiry date (MM/YY).' })
          return
        }
        if (cvv.length < 3 || cvv.length > 4) {
          res.status(400).json({ error: 'Please enter a valid 3- or 4-digit CVV.' })
          return
        }
        const brand = detectCardBrand(digits)
        const last4 = digits.slice(-4)
        order.method = 'card'
        order.summary = `${brand} ending in ${last4}`
      } else if (method === 'upi') {
        const viaQr = req.body?.viaQr === true
        if (viaQr) {
          order.method = 'upi'
          order.summary = 'UPI QR (litgrid.store@upi)'
        } else {
          const upiId = typeof req.body?.upiId === 'string' ? req.body.upiId.trim().toLowerCase() : ''
          if (!/^[a-z0-9._-]{2,64}@[a-z]{2,32}$/.test(upiId)) {
            res.status(400).json({ error: 'Please scan or enter a valid UPI ID (for example, name@upi).' })
            return
          }
          order.method = 'upi'
          order.summary = `UPI (${upiId})`
        }
      } else if (method === 'netbanking') {
        const allowedBanks = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra']
        const bank = typeof req.body?.bank === 'string' ? req.body.bank.trim() : ''
        if (!allowedBanks.includes(bank)) {
          res.status(400).json({ error: 'Please choose a supported bank.' })
          return
        }
        order.method = 'netbanking'
        order.summary = `Net Banking (${bank})`
      } else {
        res.status(400).json({ error: 'Unsupported payment method.' })
        return
      }

      order.status = 'paid'
      order.paymentRef = `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`
      order.paidAt = new Date().toISOString()
    }

    res.json({
      order,
      owned: getOwnedBookIds(user.id),
      orders: getUserOrders(user.id),
    })
  })

  app.use((err: { type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' })
      return
    }
    next(err)
  })

  if (IS_PROD) {
    const distDir = path.join(__dirname, 'dist')
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir))
      app.use((req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Endpoint not found.' })
          return
        }
        res.sendFile(path.join(distDir, 'index.html'))
      })
    }
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT, allowedHosts: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Litgrid server running on http://0.0.0.0:${PORT} (payment provider: ${getActiveProvider()})`)
  })
}

startServer().catch(err => {
  console.error('Failed to start Litgrid server:', err)
  process.exit(1)
})
