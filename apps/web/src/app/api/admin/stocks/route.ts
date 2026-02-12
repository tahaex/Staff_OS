import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, createItem, staticToken } from '@directus/sdk'
import { cookies } from 'next/headers'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET() {
    try {
        const items = await directus.request(
            readItems('inventory_items', {
                fields: ['*', 'fournisseur_prefere_id.nom'],
                sort: ['categorie', 'nom'],
                limit: 200
            })
        )
        return NextResponse.json(items)
    } catch {
        return NextResponse.json({ error: 'Erreur chargement stocks' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const data = await request.json()
        const newItem = await directus.request(
            createItem('inventory_items', {
                ...data,
                restaurant_id: 'e480df20-XXXX-XXXX-XXXX-XXXXXXXXXXXX', // Replace with real ID
            })
        )
        return NextResponse.json(newItem)
    } catch {
        return NextResponse.json({ error: 'Erreur creation stock' }, { status: 500 })
    }
}
