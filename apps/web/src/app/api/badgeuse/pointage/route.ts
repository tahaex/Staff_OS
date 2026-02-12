import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, createItem, updateItem, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { action, collaborateur_id, restaurant_id, pointage_id, shift } = body

        console.log('Pointage request:', { action, collaborateur_id, restaurant_id, pointage_id, shift })

        if (!collaborateur_id) {
            return NextResponse.json({ error: 'Collaborateur ID manquant' }, { status: 400 })
        }

        if (!restaurant_id && action === 'clock_in') {
            return NextResponse.json({ error: 'Restaurant ID manquant' }, { status: 400 })
        }

        const now = new Date()
        const today = now.toISOString().split('T')[0]
        const currentTime = now.toTimeString().split(' ')[0].slice(0, 5)

        switch (action) {
            case 'clock_in': {
                // Create new pointage with shift
                console.log('Creating pointage:', { collaborateur_id, restaurant_id, date_travail: today, heure_arrivee: currentTime, shift })
                await directus.request(
                    createItem('rh_pointages', {
                        collaborateur_id,
                        restaurant_id,
                        date_travail: today,
                        heure_arrivee: currentTime,
                        statut: 'en_cours',
                        shift: shift || 'matin'
                    })
                )
                return NextResponse.json({
                    success: true,
                    message: `Arrivee enregistree (${shift || 'matin'}) a ${currentTime}`
                })
            }

            case 'clock_out': {
                if (!pointage_id) {
                    return NextResponse.json({ error: 'Aucun pointage en cours' }, { status: 400 })
                }

                // Update pointage with departure time
                await directus.request(
                    updateItem('rh_pointages', pointage_id, {
                        heure_depart: currentTime,
                        statut: 'termine'
                    })
                )
                return NextResponse.json({
                    success: true,
                    message: `Depart enregistre a ${currentTime}`
                })
            }

            case 'start_break': {
                if (!pointage_id) {
                    return NextResponse.json({ error: 'Aucun pointage en cours' }, { status: 400 })
                }

                // Create pause
                await directus.request(
                    createItem('rh_pauses', {
                        pointage_id,
                        type_pause: 'pause_normale',
                        heure_debut: currentTime
                    })
                )
                return NextResponse.json({
                    success: true,
                    message: `Pause commencee a ${currentTime}`
                })
            }

            case 'end_break': {
                if (!pointage_id) {
                    return NextResponse.json({ error: 'Aucun pointage en cours' }, { status: 400 })
                }

                // Find active pause and update it
                const pauses = await directus.request(
                    readItems('rh_pauses', {
                        filter: {
                            pointage_id: { _eq: pointage_id },
                            heure_fin: { _null: true }
                        },
                        limit: 1
                    })
                )

                if (pauses && pauses.length > 0) {
                    const startTime = pauses[0].heure_debut
                    const startParts = startTime.split(':').map(Number)
                    const endParts = currentTime.split(':').map(Number)
                    const durationMinutes = (endParts[0] * 60 + endParts[1]) - (startParts[0] * 60 + startParts[1])

                    await directus.request(
                        updateItem('rh_pauses', pauses[0].id, {
                            heure_fin: currentTime,
                            duree_minutes: durationMinutes
                        })
                    )
                }

                return NextResponse.json({
                    success: true,
                    message: `Pause terminee a ${currentTime}`
                })
            }

            default:
                return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
        }

    } catch (error: unknown) {
        console.error('Pointage error:', JSON.stringify(error, null, 2))

        let errorMessage = 'Erreur serveur'

        if (error instanceof Error) {
            errorMessage = error.message
        } else if (typeof error === 'object' && error !== null) {
            // Directus SDK often returns an object with errors array
            const err = error as { errors?: Array<{ message?: string }> }
            if (err.errors && err.errors.length > 0) {
                errorMessage = err.errors[0].message || JSON.stringify(err.errors)
            } else {
                errorMessage = JSON.stringify(error)
            }
        }

        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        )
    }
}
