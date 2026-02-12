import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, updateItem, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function PATCH(request: NextRequest) {
    try {
        const { id, heure_arrivee, heure_depart } = await request.json()

        if (!id) {
            return NextResponse.json({ error: 'ID requis' }, { status: 400 })
        }

        await directus.request(
            updateItem('rh_pointages', id, {
                heure_arrivee,
                heure_depart,
                modifie_le: new Date().toISOString()
            })
        )

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Edit pointage error:', error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}
