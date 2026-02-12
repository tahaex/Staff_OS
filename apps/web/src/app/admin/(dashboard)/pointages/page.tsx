import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PointagesTable } from './pointages-table'
import { PointagesFilters } from './pointages-filters'
import { getDateRange } from '@/lib/date-utils'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface Pointage {
    id: string
    date_travail: string
    heure_arrivee: string
    heure_depart: string | null
    shift: string
    statut: string
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

interface PageProps {
    searchParams: Promise<{ range?: string }>
}

async function getPointages(range: string) {
    const { start, end } = getDateRange(range)

    try {
        const pointages = await directus.request(
            readItems('rh_pointages', {
                fields: [
                    'id',
                    'date_travail',
                    'heure_arrivee',
                    'heure_depart',
                    'shift',
                    'statut',
                    'collaborateur_id.id',
                    'collaborateur_id.prenom',
                    'collaborateur_id.nom'
                ],
                filter: {
                    date_travail: {
                        _gte: start,
                        _lte: end
                    }
                },
                sort: ['-date_travail', '-heure_arrivee'],
                limit: 100
            })
        )
        return pointages as Pointage[]
    } catch (error) {
        console.error('Error fetching pointages:', error)
        return []
    }
}

export default async function PointagesPage({ searchParams }: PageProps) {
    const params = await searchParams
    const range = params.range || 'today'
    const pointages = await getPointages(range)

    const pendingCount = pointages.filter(p => p.statut === 'en_cours').length
    const validatedCount = pointages.filter(p => p.statut === 'valide' || p.statut === 'termine').length

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pointages</h1>
                    <p className="text-gray-500 dark:text-slate-400">Gestion des pointages employes</p>
                </div>
                <div className="flex gap-2 items-center">
                    <PointagesFilters currentRange={range} pointages={pointages} />
                    <Badge variant="outline" className="border-orange-500 text-orange-500">
                        {pendingCount} en cours
                    </Badge>
                    <Badge variant="outline" className="border-green-500 text-green-500">
                        {validatedCount} termines
                    </Badge>
                </div>
            </div>

            <Card className="glass-card border-none">
                <CardContent className="p-0">
                    <PointagesTable pointages={pointages} />
                </CardContent>
            </Card>
        </div>
    )
}
