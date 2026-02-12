import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, createItem, updateItem, deleteItem, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const start = searchParams.get('start')
    const end = searchParams.get('end')

    try {
        const filter: any = {}
        if (start && end) {
            filter.date_travail = { _between: [start, end] }
        }

        const shifts = await directus.request(
            readItems('rh_pointages', {
                filter,
                fields: ['id', 'date_travail', 'heure_arrivee', 'heure_depart', 'collaborateur_id.id', 'collaborateur_id.prenom', 'collaborateur_id.nom', 'collaborateur_id.role'],
                limit: 200
            })
        )
        return NextResponse.json(shifts)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { collaborateur_id, date_travail, heure_arrivee, heure_depart } = body

        if (!collaborateur_id || !date_travail) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const newShift = await directus.request(
            createItem('rh_pointages', {
                collaborateur_id,
                date_travail,
                heure_arrivee,
                heure_depart,
                statut: 'planifie' // Or 'en_attente' depending on logic, 'planifie' seems appropriate for planning
            })
        )
        return NextResponse.json(newShift)
    } catch (error: any) {
        console.error('PROD DEBUG: Planning POST Error:', error)
        console.error(JSON.stringify(error, null, 2))
        return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json()
        const { id, date_travail, heure_arrivee, heure_depart } = body

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const updateData: any = {}
        if (date_travail) updateData.date_travail = date_travail
        if (heure_arrivee !== undefined) updateData.heure_arrivee = heure_arrivee
        if (heure_depart !== undefined) updateData.heure_depart = heure_depart

        const updated = await directus.request(
            updateItem('rh_pointages', id, updateData)
        )
        return NextResponse.json(updated)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    try {
        await directus.request(deleteItem('rh_pointages', id))
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
