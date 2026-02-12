import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AbsencesTable } from './absences-table'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface Absence {
    id: string
    date_debut: string
    date_fin: string
    type_absence: string
    motif: string
    statut: string
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

async function getAbsences() {
    try {
        const absences = await directus.request(
            readItems('rh_absences', {
                fields: [
                    'id',
                    'date_debut',
                    'date_fin',
                    'type_absence',
                    'motif',
                    'statut',
                    'collaborateur_id.id',
                    'collaborateur_id.prenom',
                    'collaborateur_id.nom'
                ],
                sort: ['-date_debut'],
                limit: 50
            })
        )
        return absences as Absence[]
    } catch (error) {
        console.error('Error fetching absences:', error)
        return []
    }
}

export default async function AbsencesPage() {
    const absences = await getAbsences()

    const pendingCount = absences.filter(a => a.statut === 'en_attente').length
    const approvedCount = absences.filter(a => a.statut === 'approuve').length

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Absences</h1>
                    <p className="text-gray-500 dark:text-slate-400">Gestion des demandes d'absence</p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="outline" className="border-orange-500 text-orange-500">
                        {pendingCount} en attente
                    </Badge>
                    <Badge variant="outline" className="border-green-500 text-green-500">
                        {approvedCount} approuvees
                    </Badge>
                </div>
            </div>

            <Card className="glass-card border-none">
                <CardContent className="p-0">
                    <AbsencesTable absences={absences} />
                </CardContent>
            </Card>
        </div>
    )
}
