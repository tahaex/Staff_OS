import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, createItem, deleteItem, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function POST(request: NextRequest) {
    try {
        const data = await request.json()
        const newItem = await directus.request(
            createItem('checklist_items', data)
        )
        return NextResponse.json(newItem)
    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: 'Erreur creation item' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const itemId = searchParams.get('itemId')
        if (!itemId) return NextResponse.json({ error: 'Missing ID' }, { status: 400 })

        await directus.request(deleteItem('checklist_items', itemId))
        return NextResponse.json({ success: true })
    } catch {
        return NextResponse.json({ error: 'Erreur suppression' }, { status: 500 })
    }
}
