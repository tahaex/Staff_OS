import { createDirectus, rest, createItems, staticToken } from '@directus/sdk'
import { NextResponse } from 'next/server'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function POST(request: Request) {
    try {
        const { items } = await request.json()

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'No items provided' }, { status: 400 })
        }

        // Get default restaurant ID (assuming single restaurant for now)
        // Ideally pass this from the client context
        const restaurantId = '75811410-e56e-4437-9759-338b556f8f55'

        // Enrich items with restaurant_id and status
        const itemsToCreate = items.map((item: any) => ({
            ...item,
            restaurant_id: restaurantId,
            statut: item.quantite <= item.seuil_alerte ? 'critique' : (item.quantite <= item.seuil_alerte * 1.5 ? 'faible' : 'ok'),
            date_mise_a_jour: new Date().toISOString()
        }))

        // Directus createItems creates multiple items
        const result = await directus.request(
            createItems('stocks', itemsToCreate)
        )

        return NextResponse.json({ success: true, count: result.length })
    } catch (error) {
        console.error('Import Error:', error)
        return NextResponse.json({ error: 'Failed to import stocks' }, { status: 500 })
    }
}
