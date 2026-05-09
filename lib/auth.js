import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET

export function signAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' })
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' })
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, ACCESS_SECRET)
  } catch {
    return null
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, REFRESH_SECRET)
  } catch {
    return null
  }
}

export async function getAuthUser(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null

  const token = authHeader.slice(7)
  return verifyAccessToken(token)
}

export async function setRefreshTokenCookie(token) {
  const cookieStore = await cookies()
  cookieStore.set('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
    path: '/',
  })
}

export async function clearRefreshTokenCookie() {
  const cookieStore = await cookies()
  cookieStore.delete('refreshToken')
}

export async function getRefreshTokenFromCookie() {
  const cookieStore = await cookies()
  return cookieStore.get('refreshToken')?.value
}
