import { createDirectus, rest, createItems, readItems, createItem, staticToken } from '@directus/sdk'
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

        // 1. Fetch existing categories to map names to IDs
        const existingCategories = await directus.request(
            readItems('categories_menu', {
                fields: ['id', 'nom'],
                limit: -1
            })
        )

        const categoryMap = new Map(existingCategories.map((c: any) => [c.nom.toLowerCase(), c.id]))
        const newCategoriesToCreate = new Set<string>()

        // 2. Identify new categories
        items.forEach((item: any) => {
            if (item.categorie && !categoryMap.has(item.categorie.toLowerCase())) {
                newCategoriesToCreate.add(item.categorie)
            }
        })

        // 3. Create new categories if any
        let categoriesCreatedCount = 0
        if (newCategoriesToCreate.size > 0) {
            for (const catName of newCategoriesToCreate) {
                try {
                    const newCat = await directus.request(
                        createItem('categories_menu', {
                            nom: catName,
                            description: 'Importé automatiquement'
                        })
                    )
                    categoryMap.set(catName.toLowerCase(), newCat.id)
                    categoriesCreatedCount++
                } catch (e) {
                    console.error(`Failed to create category ${catName}`, e)
                }
            }
        }

        // 4. Prepare Items
        const itemsToCreate = items.map((item: any) => ({
            nom: item.nom,
            description: item.description,
            prix: item.prix,
            categorie_id: categoryMap.get(item.categorie?.toLowerCase()) || null,
            disponible: true,
            image: null // No image upload via CSV for now
        }))

        // 5. Bulk Create
        const result = await directus.request(
            createItems('menu', itemsToCreate)
        )

        return NextResponse.json({
            success: true,
            created: result.length,
            categoriesCreated: categoriesCreatedCount
        })

    } catch (error: any) {
        console.error('Import Menu Error:', error)
        return NextResponse.json({
            error: 'Failed to import menu',
            details: error.message
        }, { status: 500 })
    }
}
