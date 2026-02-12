import { NextRequest, NextResponse } from 'next/server'
import { login } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json()

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email et mot de passe requis' },
                { status: 400 }
            )
        }

        const result = await login(email, password)

        if (!result.success) {
            return NextResponse.json(
                { error: result.error },
                { status: 401 }
            )
        }

        // Set cookies
        const cookieStore = await cookies()

        cookieStore.set('directus_token', result.access_token!, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: result.expires ? result.expires / 1000 : 900000 // 15 min default
        })

        if (result.refresh_token) {
            cookieStore.set('directus_refresh_token', result.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 60 * 24 * 7 // 7 days
            })
        }

        return NextResponse.json({
            success: true,
            message: 'Connexion reussie'
        })

    } catch (error) {
        console.error('Login API error:', error)
        return NextResponse.json(
            { error: 'Erreur serveur' },
            { status: 500 }
        )
    }
}
