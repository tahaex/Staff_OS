import { NextRequest, NextResponse } from 'next/server'
import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const collaborateurId = searchParams.get('collaborateurId')

        // Fetch open shifts (missing departure status) that are older than 12 hours
        // OR standard notifications table if you create one later.
        // For now, let's create dynamic notifications based on "en_cours" pointages > 12h

        const now = new Date()
        const twelveHoursAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString()

        const pointageFilter: any = {
            _and: [
                { statut: { _eq: 'en_cours' } },
                { date_travail: { _lte: twelveHoursAgo.split('T')[0] } }, // Date logic simplification
                { heure_arrivee: { _nnull: true } },
                { heure_depart: { _null: true } }
            ]
        }

        if (collaborateurId) {
            pointageFilter._and.push({ collaborateur_id: { _eq: collaborateurId } })
        }

        const openPointages = await directus.request(
            readItems('rh_pointages', {
                filter: pointageFilter,
                fields: ['id', 'date_travail', 'heure_arrivee', 'collaborateur_id.prenom', 'collaborateur_id.nom'],
                limit: 10
            })
        )

        // Transform into notifications
        // Fetch pending absences
        const absenceFilter: any = { statut: { _eq: 'en_attente' } }
        if (collaborateurId) {
            absenceFilter.collaborateur_id = { _eq: collaborateurId }
        }

        const pendingAbsences = await directus.request(
            readItems('rh_absences', {
                filter: absenceFilter,
                fields: ['id', 'date_debut', 'date_fin', 'type_absence', 'collaborateur_id.prenom', 'collaborateur_id.nom'],
                limit: 10
            })
        )

        const notifications = [
            ...(openPointages as any[]).map(p => ({
                id: `ptg-${p.id}`,
                title: collaborateurId ? 'Oubli de pointage' : 'Pointage oublié ?',
                message: collaborateurId
                    ? `Vous n'avez pas pointé votre départ du ${new Date(p.date_travail).toLocaleDateString('fr-FR')}`
                    : `${p.collaborateur_id?.prenom} ${p.collaborateur_id?.nom} n'a pas pointé son départ du ${new Date(p.date_travail).toLocaleDateString('fr-FR')}`,
                date: p.date_travail + 'T' + p.heure_arrivee,
                read: false,
                type: 'warning',
                link: collaborateurId ? '#' : '/admin/pointages?range=all' // No link for employee for now, or link to clock out?
            })),
            ...(pendingAbsences as any[]).map(a => ({
                id: `abs-${a.id}`,
                title: collaborateurId ? 'Demande en attente' : 'Nouvelle demande absence',
                message: collaborateurId
                    ? `Votre demande de ${a.type_absence} du ${new Date(a.date_debut).toLocaleDateString('fr-FR')} est en attente.`
                    : `${a.collaborateur_id?.prenom} ${a.collaborateur_id?.nom} demande ${a.type_absence} du ${new Date(a.date_debut).toLocaleDateString('fr-FR')}`,
                date: new Date().toISOString(), // Use current time as creation date is often missing in simplified views
                read: false,
                type: 'info',
                link: collaborateurId ? `/badgeuse/absences?id=${collaborateurId}` : '/admin/absences'
            }))
        ]

        return NextResponse.json({ notifications })
    } catch (error) {
        console.error('Fetch notifications error:', error)
        return NextResponse.json({ notifications: [] })
    }
}
