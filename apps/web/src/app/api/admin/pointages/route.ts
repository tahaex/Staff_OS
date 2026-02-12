import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, updateItem, staticToken } from '@directus/sdk'
import { cookies } from 'next/headers'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function PATCH(request: NextRequest) {
    try {
        // Verify authentication
        const cookieStore = await cookies()
        const token = cookieStore.get('directus_token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
        }

        const { id, statut } = await request.json()

        if (!id || !statut) {
            return NextResponse.json({ error: 'ID et statut requis' }, { status: 400 })
        }

        await directus.request(
            updateItem('rh_pointages', id, {
                statut,
                valide_le: new Date().toISOString()
            })
        )

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Pointages API error:', error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}
