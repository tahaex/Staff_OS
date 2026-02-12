import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, updateItem, staticToken } from '@directus/sdk'
import { cookies } from 'next/headers'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET() {
    try {
        // Assume single restaurant for now (take the first one)
        const restaurants = await directus.request(
            readItems('restaurants', { limit: 1 })
        )
        if (!restaurants || restaurants.length === 0) {
            return NextResponse.json({ error: 'Aucun restaurant trouve' }, { status: 404 })
        }
        return NextResponse.json(restaurants[0])
    } catch {
        return NextResponse.json({ error: 'Erreur chargement parametres' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const data = await request.json()
        const { id, ...updates } = data

        if (!id) {
            return NextResponse.json({ error: 'ID manquant' }, { status: 400 })
        }

        const updated = await directus.request(
            updateItem('restaurants', id, updates)
        )
        return NextResponse.json(updated)
    } catch {
        return NextResponse.json({ error: 'Erreur mise a jour' }, { status: 500 })
    }
}
