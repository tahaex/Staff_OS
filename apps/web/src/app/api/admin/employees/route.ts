import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, createItem, updateItem, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

// GET all employees
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 100

        const employees = await directus.request(
            readItems('collaborateurs', {
                fields: ['id', 'prenom', 'nom', 'role', 'email'],
                sort: ['nom', 'prenom'],
                limit
            })
        )
        return NextResponse.json(employees)
    } catch (error: any) {
        console.error('Fetch employees error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// Create new employee
export async function POST(request: NextRequest) {
    try {
        const data = await request.json()

        if (!data.prenom || !data.nom) {
            return NextResponse.json({ error: 'Prenom et nom requis' }, { status: 400 })
        }

        // Check for duplicate PIN
        if (data.code_pin) {
            const existingPin = await directus.request(
                readItems('collaborateurs', {
                    filter: { code_pin: { _eq: data.code_pin } },
                    limit: 1
                })
            )

            if (existingPin && existingPin.length > 0) {
                return NextResponse.json({ error: 'Ce code PIN est deja utilise' }, { status: 400 })
            }
        }

        // Check for duplicate Email
        if (data.email) {
            const existingEmail = await directus.request(
                readItems('collaborateurs', {
                    filter: { email: { _eq: data.email } },
                    limit: 1
                })
            )

            if (existingEmail && existingEmail.length > 0) {
                return NextResponse.json({ error: 'Cet email est deja utilise' }, { status: 400 })
            }
        }

        // Get restaurant_id from existing employee (all employees belong to same restaurant)
        const existingEmployees = await directus.request(
            readItems('collaborateurs', {
                fields: ['restaurant_id'],
                limit: 1
            })
        ) as { restaurant_id: string }[]

        const restaurantId = existingEmployees.length > 0 ? existingEmployees[0].restaurant_id : null

        if (!restaurantId) {
            return NextResponse.json({ error: 'Restaurant non trouve. Contactez l\'admin.' }, { status: 400 })
        }

        await directus.request(
            createItem('collaborateurs', {
                prenom: data.prenom,
                nom: data.nom,
                email: data.email || null,
                telephone: data.telephone || null,
                role: data.role || 'equipier',
                statut: data.statut || 'actif',
                code_pin: data.code_pin || null,
                restaurant_id: restaurantId,
                cree_le: new Date().toISOString()
            })
        )

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Create employee error:', error)
        return NextResponse.json({
            error: error.message || JSON.stringify(error) || 'Erreur inconnue',
            details: error.errors // Directus sometimes returns errors array
        }, { status: 500 })
    }
}

// Update employee
export async function PATCH(request: NextRequest) {
    try {
        const data = await request.json()

        if (!data.id) {
            return NextResponse.json({ error: 'ID requis' }, { status: 400 })
        }

        await directus.request(
            updateItem('collaborateurs', data.id, {
                prenom: data.prenom,
                nom: data.nom,
                email: data.email || null,
                telephone: data.telephone || null,
                role: data.role,
                statut: data.statut,
                modifie_le: new Date().toISOString()
            })
        )

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Update employee error:', error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}

// Delete employee
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'ID requis' }, { status: 400 })
        }

        // Logic check: cannot delete self? (Skipping for now)

        await directus.request(
            updateItem('collaborateurs', id, {
                statut: 'inactif' // Soft Delete prefered
            })
        )
        // OR Hard delete: await directus.request(deleteItem('collaborateurs', id))

        // Let's do a hard delete for now per user request context "Delete"
        // But safer to just set inactive usually. The user asked "Delete".
        // Let's do Soft Delete -> 'inactif' (Archive) is safer for history preservation.
        // Wait, if I do soft delete, they stay in the list but marked inactive.
        // To remove them from list, I should filter in GET or actually delete.
        // User said "I cant delete", implies removal.
        // I will do Filtered Soft Delete (Archive) or Hard Delete.
        // Let's do Hard Delete to be clean, unless there are foreign keys. Pointages linked.
        // Directus might block Hard Delete if pointages exist.
        // Better strategy: Soft Delete (statut = archive).

        // Actually, if I update status to 'archive', I need to add 'archive' to enum.
        // Current enums: 'actif', 'inactif'.
        // Let's try HARD DELETE. If it fails due to FK, I will return error.

        // await directus.request(deleteItem('collaborateurs', id))
        // Hard delete is risky.

        // Let's settle on: Soft Delete (statut = inactif). The user can filter them out.
        // But the user might want them gone.
        // Let's try Hard Delete.

        try {
            // @ts-ignore
            const { deleteItem } = await import('@directus/sdk');
            await directus.request(deleteItem('collaborateurs', id));
            return NextResponse.json({ success: true })
        } catch (fkError) {
            console.log("Hard delete failed, fallback to soft delete", fkError)
            await directus.request(
                updateItem('collaborateurs', id, { statut: 'inactif' })
            )
            return NextResponse.json({ success: true, message: 'Marqué comme inactif (historique existant)' })
        }

    } catch (error) {
        console.error('Delete employee error:', error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}
