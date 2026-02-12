import { NextResponse } from 'next/server'
import { createDirectus, rest, staticToken, createField, readFields } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET() {
    try {
        console.log('Checking Directus Schema...')

        // 1. Check if field exists
        try {
            const fields = await directus.request(readFields('checklist_executions'))
            const hasCommentaire = fields.some((f: any) => f.field === 'commentaire')

            if (hasCommentaire) {
                return NextResponse.json({ message: 'Le champ commentaire existe déjà.' })
            }
        } catch (e) {
            console.log('Error reading fields, trying to create anyway...')
        }

        // 2. Create Field
        console.log('Creating commentaire field...')
        await directus.request(
            createField('checklist_executions', {
                field: 'commentaire',
                type: 'text',
                meta: {
                    interface: 'textarea',
                    readonly: false,
                    hidden: false,
                    width: 'full',
                    note: 'Commentaire libre pour l\'exécution'
                },
                schema: {
                    name: 'commentaire',
                    table: 'checklist_executions',
                    data_type: 'text',
                    default_value: null,
                    is_nullable: true,
                }
            })
        )

        return NextResponse.json({ success: true, message: 'Champ commentaire créé avec succès !' })
    } catch (error: any) {
        console.error('Schema setup error:', error)
        return NextResponse.json({
            error: 'Erreur configuration schema',
            details: error.message,
            full: error
        }, { status: 500 })
    }
}
