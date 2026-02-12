import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, readItem, createItem, updateItem, deleteItem, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

// GET: List active checklists for Employee with Today's status
export async function GET() {
    try {
        const today = new Date().toISOString().split('T')[0]

        // 1. Get Models
        const models = await directus.request(
            readItems('checklist_modeles', {
                filter: { actif: { _eq: true } },
                fields: ['*', 'items.*'],
                limit: 10
            })
        )

        // 2. Get Executions for Today
        // In a real multi-tenant app, we would filter by restaurant_id here
        const executions = await directus.request(
            readItems('checklist_executions', {
                filter: {
                    date_execution: { _eq: today }
                },
                fields: ['*', 'checklist_reponses.*']
            })
        )

        // 3. Merge Execution data into Models
        const modelsWithStatus = models.map(model => {
            const execution = executions.find((e: any) => e.modele_id === model.id)
            return {
                ...model,
                execution: execution || null
            }
        })

        console.log('API Returning executions count:', executions.length)
        if (executions.length > 0) {
            console.log('First execution sample:', JSON.stringify(executions[0], null, 2))
        }

        return NextResponse.json(modelsWithStatus)
    } catch (error) {
        console.error('Error fetching checklists:', error)
        return NextResponse.json([])
    }
}

// POST: Submit execution
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        console.log('Received checklist submission:', body)

        const { modele_id, responses, collaborateur_id, commentaire } = body

        if (!collaborateur_id) {
            console.error('Missing collaborateur_id')
            return NextResponse.json({ error: 'Collaborateur requis' }, { status: 400 })
        }

        // Fetch model to get restaurant_id
        const model = await directus.request(
            readItem('checklist_modeles', modele_id, {
                fields: ['restaurant_id', 'shift']
            })
        )

        // Check if execution already exists
        const existingExecutions = await directus.request(
            readItems('checklist_executions', {
                filter: {
                    modele_id: { _eq: modele_id },
                    date_execution: { _eq: new Date().toISOString().split('T')[0] }
                },
                limit: 1
            })
        )

        let executionId = existingExecutions[0]?.id

        if (executionId) {
            console.log(`Attempting update for execution ${executionId} with comment:`, commentaire ? 'Yes' : 'No')
            console.log('Update payload:', {
                statut: 'complete',
                executee_par: collaborateur_id,
                commentaire: commentaire,
                heure_fin: new Date().toISOString()
            })
            console.log('Updating existing execution:', executionId)
            // Update existing execution
            await directus.request(
                updateItem('checklist_executions', executionId, {
                    statut: 'complete',
                    executee_par: collaborateur_id,
                    commentaire: commentaire,
                    heure_fin: new Date().toISOString()
                })
            )

            // Delete old responses to replace them (simplest strategy for now)
            const oldResponses = await directus.request(
                readItems('checklist_reponses', {
                    filter: { execution_id: { _eq: executionId } },
                    fields: ['id']
                })
            )

            if (oldResponses.length > 0) {
                await directus.request(
                    deleteItem('checklist_reponses', oldResponses.map((r: any) => r.id))
                )
            }

        } else {
            // Create New Execution
            console.log('Creating execution for:', { modele_id, collaborateur_id, restaurant_id: model.restaurant_id })
            const execution = await directus.request(
                createItem('checklist_executions', {
                    modele_id,
                    restaurant_id: model.restaurant_id,
                    shift: model.shift,
                    date_execution: new Date().toISOString().split('T')[0],
                    statut: 'complete',
                    executee_par: collaborateur_id,
                    commentaire: commentaire,
                    heure_debut: new Date().toISOString(),
                    heure_fin: new Date().toISOString()
                })
            )
            executionId = execution.id
            console.log('Execution created:', executionId)
        }

        // 2. Create Responses
        const promises = Object.entries(responses).map(async ([itemId, value]) => {
            await directus.request(
                createItem('checklist_reponses', {
                    execution_id: executionId,
                    item_id: itemId,
                    valeur: String(value),
                    conforme: true
                })
            )
        })

        await Promise.all(promises)
        console.log('Responses saved')

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Checklist submission error:', error)
        // Try to safe stringify error
        const errorMessage = error?.message || error?.toString() || 'Erreur inconnue'
        const errorBody = error?.errors || error // Directus errors often have an 'errors' array

        console.error('Detailed Error:', JSON.stringify(errorBody, null, 2))

        return NextResponse.json({
            error: 'Erreur enregistrement',
            details: errorMessage,
            raw: errorBody
        }, { status: 500 })
    }
}

// PATCH: Update specific execution (Admin Edit)
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json()
        const { id, commentaire, statut } = body

        if (!id) {
            return NextResponse.json({ error: 'ID requis' }, { status: 400 })
        }

        console.log('Updating execution:', id, { commentaire, statut })

        await directus.request(
            updateItem('checklist_executions', id, {
                ...(commentaire !== undefined && { commentaire }),
                ...(statut !== undefined && { statut })
            })
        )

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Update error:', error)
        return NextResponse.json({ error: 'Erreur mise à jour', details: error.message }, { status: 500 })
    }
}

// DELETE: Remove execution (Rollback)
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id') // Direct ID delete
        const modele_id = searchParams.get('modele_id')

        let executionId = id

        // If no ID provided, try to find by composition
        if (!executionId) {
            if (!modele_id) {
                return NextResponse.json({ error: 'ID ou Paramètres manquants' }, { status: 400 })
            }

            const today = new Date().toISOString().split('T')[0]

            // Find execution
            const executions = await directus.request(
                readItems('checklist_executions', {
                    filter: {
                        modele_id: { _eq: modele_id },
                        date_execution: { _eq: today }
                    },
                    fields: ['id'],
                    limit: 1
                })
            )

            if (executions.length > 0) {
                executionId = executions[0].id
            }
        }

        if (executionId) {
            console.log('Deleting execution:', executionId)

            // 1. Delete Responses first
            try {
                const responses = await directus.request(
                    readItems('checklist_reponses', {
                        filter: { execution_id: { _eq: executionId } },
                        fields: ['id']
                    })
                )

                if (responses.length > 0) {
                    await directus.request(
                        deleteItem('checklist_reponses', responses.map((r: any) => r.id))
                    )
                }
            } catch (e: any) {
                console.warn('Cannot delete responses (permission issue?):', e.message)
            }

            // 2. Delete Execution
            await directus.request(
                deleteItem('checklist_executions', executionId)
            )

            return NextResponse.json({ success: true })
        }

        return NextResponse.json({ error: 'Exécution non trouvée' }, { status: 404 })

    } catch (error: any) {
        console.error('Delete error:', error)
        return NextResponse.json({ error: 'Erreur suppression', details: error.message }, { status: 500 })
    }
}
