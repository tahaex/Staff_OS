import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, createItem, staticToken } from '@directus/sdk'
import { cookies } from 'next/headers'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET() {
    try {
        const models = await directus.request(
            readItems('checklist_modeles', {
                fields: ['*', 'items.*'], // Fetch items nested? Directus relational fetch
                sort: ['ordre', 'nom'],
                limit: 100
            })
        )
        return NextResponse.json(models)
    } catch {
        // Return empty if failure (e.g. collection missing)
        return NextResponse.json([])
    }
}

export async function POST(request: NextRequest) {
    try {
        const data = await request.json()
        const newModel = await directus.request(
            createItem('checklist_modeles', {
                ...data,
                restaurant_id: 'e480df20-XXXX-XXXX-XXXX-XXXXXXXXXXXX', // Replace
            })
        )
        return NextResponse.json(newModel)
    } catch {
        return NextResponse.json({ error: 'Erreur creation checklist' }, { status: 500 })
    }
}
