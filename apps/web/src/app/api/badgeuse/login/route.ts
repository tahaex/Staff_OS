import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function POST(request: NextRequest) {
    try {
        const { pin } = await request.json()

        if (!pin || pin.length !== 4) {
            return NextResponse.json(
                { error: 'Code PIN invalide' },
                { status: 400 }
            )
        }

        // Find collaborateur with matching PIN
        const collaborateurs = await directus.request(
            readItems('collaborateurs', {
                filter: {
                    code_pin: { _eq: pin },
                    statut: { _eq: 'actif' }
                },
                fields: ['id', 'prenom', 'nom', 'role', 'restaurant_id'],
                limit: 1
            })
        )

        if (!collaborateurs || collaborateurs.length === 0) {
            return NextResponse.json(
                { error: 'Code PIN incorrect' },
                { status: 401 }
            )
        }

        const collaborateur = collaborateurs[0]

        // Create Badgeuse Session Cookie
        const sessionData = JSON.stringify({
            id: collaborateur.id,
            prenom: collaborateur.prenom,
            nom: collaborateur.nom,
            role: collaborateur.role
        })

        // Return response with cookie
        const response = NextResponse.json({
            success: true,
            collaborateur_id: collaborateur.id
        })

        response.cookies.set('badgeuse_session', sessionData, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 12 // 12 hours
        })

        return response

    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.json(
            { error: 'Erreur serveur' },
            { status: 500 }
        )
    }
}
