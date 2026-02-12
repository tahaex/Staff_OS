import { cookies } from 'next/headers'

const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055'

// Server-side: Get session from cookies
export async function getSession() {
    const cookieStore = await cookies()
    const token = cookieStore.get('directus_token')?.value
    const refreshToken = cookieStore.get('directus_refresh_token')?.value

    if (!token) {
        return null
    }

    return {
        token,
        refreshToken
    }
}

// Server-side: Check if user is authenticated
export async function isAuthenticated() {
    const session = await getSession()
    return session !== null
}

// Login using fetch directly (avoids SDK type issues)
export async function login(email: string, password: string) {
    try {
        const response = await fetch(`${directusUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        })

        if (!response.ok) {
            return {
                success: false,
                error: 'Email ou mot de passe incorrect'
            }
        }

        const data = await response.json()

        return {
            success: true,
            access_token: data.data.access_token,
            refresh_token: data.data.refresh_token,
            expires: data.data.expires
        }
    } catch (error) {
        console.error('Login error:', error)
        return {
            success: false,
            error: 'Erreur de connexion au serveur'
        }
    }
}

// Get current user info
export async function getCurrentUser(token: string) {
    try {
        const response = await fetch(`${directusUrl}/users/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })

        if (!response.ok) {
            return null
        }

        const data = await response.json()
        return data.data
    } catch {
        return null
    }
}
// Get current badgeuse user
export async function getBadgeuseUser() {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get('badgeuse_session')?.value

    if (!sessionCookie) {
        return null
    }

    try {
        return JSON.parse(sessionCookie)
    } catch {
        return null
    }
}
