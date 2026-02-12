import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, Calendar } from 'lucide-react'
import Link from 'next/link'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface Planning {
    id: string
    date_travail: string
    heure_debut?: string
    heure_fin?: string
    poste?: string
    shift?: string
}

interface PlanningProps {
    searchParams: Promise<{ id?: string }>
}

async function getCollaborateur(id: string) {
    try {
        const result = await directus.request(
            readItems('collaborateurs', {
                filter: { id: { _eq: id } },
                fields: ['id', 'prenom', 'nom'],
                limit: 1
            })
        )
        return result?.[0] || null
    } catch {
        return null
    }
}

async function getPlannings(collaborateurId: string) {
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay() + 1) // Monday
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)

    try {
        const plannings = await directus.request(
            readItems('plannings', {
                filter: {
                    collaborateur_id: { _eq: collaborateurId },
                    date_travail: {
                        _gte: startOfWeek.toISOString().split('T')[0],
                        _lte: endOfWeek.toISOString().split('T')[0]
                    }
                },
                fields: ['id', 'date_travail', 'heure_debut', 'heure_fin', 'poste', 'shift'],
                sort: ['date_travail']
            })
        )
        return plannings || []
    } catch {
        return []
    }
}

const joursSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

export default async function PlanningPage({ searchParams }: PlanningProps) {
    const params = await searchParams
    const collaborateurId = params.id

    if (!collaborateurId) {
        redirect('/badgeuse')
    }

    const collaborateur = await getCollaborateur(collaborateurId)
    if (!collaborateur) {
        redirect('/badgeuse')
    }

    const plannings = await getPlannings(collaborateurId)

    // Generate week days
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay() + 1)

    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(startOfWeek)
        date.setDate(startOfWeek.getDate() + i)
        return {
            date: date.toISOString().split('T')[0],
            jour: joursSemaine[i],
            formatted: formatDate(date.toISOString())
        }
    })

    // Map plannings to days
    const planningMap = new Map<string, Planning>()
        ; (plannings as Planning[]).forEach((p) => {
            planningMap.set(p.date_travail, p)
        })

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-2xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href={`/badgeuse/dashboard?id=${collaborateurId}`}>
                        <Button variant="outline" size="icon" className="glass-card w-10 h-10 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Planning</h1>
                        <p className="text-slate-500 dark:text-slate-400">Semaine en cours</p>
                    </div>
                </div>

                {/* Week Calendar */}
                <div className="space-y-3">
                    {weekDays.map((day) => {
                        const planning = planningMap.get(day.date)
                        const isToday = day.date === today.toISOString().split('T')[0]

                        return (
                            <Card
                                key={day.date}
                                className={`glass-card border-none ${isToday ? 'ring-2 ring-blue-500' : ''}`}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${planning ? 'bg-green-500/20' : 'bg-slate-200 dark:bg-slate-700'
                                                }`}>
                                                <Calendar className={`w-5 h-5 ${planning ? 'text-green-600 dark:text-green-400' : 'text-slate-500 dark:text-slate-400'}`} />
                                            </div>
                                            <div>
                                                <p className="text-slate-900 dark:text-white font-medium">{day.jour}</p>
                                                <p className="text-slate-500 dark:text-slate-400 text-sm">{day.formatted}</p>
                                            </div>
                                        </div>
                                        {planning ? (
                                            <div className="text-right">
                                                <p className="text-slate-900 dark:text-white font-semibold">
                                                    {planning.heure_debut?.slice(0, 5)} - {planning.heure_fin?.slice(0, 5)}
                                                </p>
                                                <Badge variant="outline" className="border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300">
                                                    {planning.shift || planning.poste || 'Service'}
                                                </Badge>
                                            </div>
                                        ) : (
                                            <p className="text-slate-400 dark:text-slate-500 text-sm">Repos</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {plannings.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                        Aucun planning pour cette semaine
                    </div>
                )}

            </div>
        </div>
    )
}
