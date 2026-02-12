import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, createItem, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const collaborateur_id = searchParams.get('collaborateur_id')

    if (!collaborateur_id) {
        return NextResponse.json({ error: 'ID manquant' }, { status: 400 })
    }

    try {
        const absences = await directus.request(
            readItems('rh_absences', {
                filter: { collaborateur_id: { _eq: collaborateur_id } },
                sort: ['-date_debut'],
                limit: 50
            })
        )
        return NextResponse.json(absences)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const { collaborateur_id, type_absence, date_debut, date_fin, motif } = await request.json()

        if (!collaborateur_id || !date_debut || !date_fin) {
            return NextResponse.json(
                { error: 'Donnees manquantes' },
                { status: 400 }
            )
        }

        // Get restaurant_id from collaborateur
        const collaborateurs = await directus.request(
            readItems('collaborateurs', {
                filter: { id: { _eq: collaborateur_id } },
                fields: ['restaurant_id'],
                limit: 1
            })
        )

        const restaurant_id = collaborateurs?.[0]?.restaurant_id

        // Create absence request
        await directus.request(
            createItem('rh_absences', {
                collaborateur_id,
                restaurant_id,
                type_absence,
                date_debut,
                date_fin,
                motif,
                statut: 'en_attente'
            })
        )

        return NextResponse.json({
            success: true,
            message: 'Demande envoyee avec succes'
        })

    } catch (error: any) {
        console.error('Absence error:', error)
        return NextResponse.json({
            error: error.message || JSON.stringify(error) || 'Erreur serveur',
            details: error.errors
        }, { status: 500 })
    }
}
