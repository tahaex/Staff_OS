import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItem, createItem, deleteItem, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const model = await directus.request(
            readItem('checklist_modeles', params.id, {
                fields: ['*', 'items.*']
            })
        )
        return NextResponse.json(model)
    } catch {
        return NextResponse.json({ error: 'Non trouve' }, { status: 404 })
    }
}

// Sub-route for items creation? Ideally we'd use a separate file /items, but here constructing REST style is tricky in Next App dir with [id].
// Actually, this file is at `api/admin/checklists/[id]/route.ts`. GET works.
// We can handle POST for Items here if we want? No, usually distinct resource.
// But to keep it "Simple", I'll create `api/admin/checklists/[id]/items/route.ts` next.
