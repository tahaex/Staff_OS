import { Suspense } from 'react'
import { createDirectus, rest, readItem, readItems, staticToken } from '@directus/sdk'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Clock,
    LogIn,
    LogOut,
    Coffee,
    Calendar,
    FileText,
    User,
    ChevronRight,
    ListChecks,
    CalendarOff
} from 'lucide-react'
import Link from 'next/link'
import { ClockActions } from './clock-actions'
import { ThemeToggle } from '@/components/theme-toggle'
import { Notifications } from '@/app/admin/(dashboard)/components/notifications'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface DashboardProps {
    searchParams: Promise<{ id?: string }>
}

async function getCollaborateur(id: string) {
    try {
        const collaborateur = await directus.request(
            readItem('collaborateurs', id, {
                fields: ['id', 'prenom', 'nom', 'role', 'restaurant_id']
            })
        )
        return collaborateur
    } catch {
        return null
    }
}

// Helper to extract restaurant_id (handles object reference or string)
function getRestaurantId(collaborateur: Record<string, unknown>): string {
    const restaurantId = collaborateur.restaurant_id
    if (typeof restaurantId === 'string') return restaurantId
    if (restaurantId && typeof restaurantId === 'object' && 'id' in restaurantId) {
        return (restaurantId as { id: string }).id
    }
    return ''
}

async function getTodayPointage(collaborateurId: string) {
    const today = new Date().toISOString().split('T')[0]
    try {
        const pointages = await directus.request(
            readItems('rh_pointages', {
                filter: {
                    collaborateur_id: { _eq: collaborateurId },
                    date_travail: { _eq: today },
                    heure_depart: { _null: true } // Only get active pointage
                },
                fields: ['id', 'heure_arrivee', 'heure_depart', 'statut', 'shift'],
                limit: 1
            })
        )
        return pointages?.[0] || null
    } catch {
        return null
    }
}

async function getLastPointage(collaborateurId: string) {
    const today = new Date().toISOString().split('T')[0]
    try {
        const pointages = await directus.request(
            readItems('rh_pointages', {
                filter: {
                    collaborateur_id: { _eq: collaborateurId },
                    date_travail: { _eq: today }
                },
                fields: ['id', 'heure_arrivee', 'heure_depart', 'statut', 'shift'],
                sort: ['-cree_le'],
                limit: 1
            })
        )
        return pointages?.[0] || null
    } catch {
        return null
    }
}

async function hasActivePause(pointageId: string) {
    try {
        const pauses = await directus.request(
            readItems('rh_pauses', {
                filter: {
                    pointage_id: { _eq: pointageId },
                    heure_fin: { _null: true }
                },
                limit: 1
            })
        )
        return pauses && pauses.length > 0
    } catch {
        return false
    }
}

// Get shifts already used today (to prevent duplicate clock-in)
async function getUsedShifts(collaborateurId: string): Promise<string[]> {
    const today = new Date().toISOString().split('T')[0]
    try {
        const pointages = await directus.request(
            readItems('rh_pointages', {
                filter: {
                    collaborateur_id: { _eq: collaborateurId },
                    date_travail: { _eq: today }
                },
                fields: ['shift']
            })
        )
        return (pointages || []).map((p: { shift?: string }) => p.shift || '').filter(Boolean)
    } catch {
        return []
    }
}

export default async function DashboardPage({ searchParams }: DashboardProps) {
    const params = await searchParams
    const collaborateurId = params.id

    if (!collaborateurId) {
        redirect('/badgeuse')
    }

    const collaborateur = await getCollaborateur(collaborateurId)

    if (!collaborateur) {
        redirect('/badgeuse')
    }

    // Get active pointage (no departure) or last pointage
    const activePointage = await getTodayPointage(collaborateurId)
    const lastPointage = await getLastPointage(collaborateurId)

    // Check if there's an active pause
    const activePause = activePointage?.id ? await hasActivePause(activePointage.id as string) : false

    // Get shifts already used today
    const usedShifts = await getUsedShifts(collaborateurId)

    const now = new Date()
    const timeString = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    const dateString = now.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    })

    // Determine current status
    let status: 'absent' | 'working' | 'on_break' | 'finished' = 'absent'
    let statusLabel = 'Non pointe'
    let statusColor = 'bg-slate-500'
    let currentShift = ''

    if (activePointage) {
        // Active shift (no departure)
        if (activePause) {
            status = 'on_break'
            statusLabel = 'En pause'
            statusColor = 'bg-orange-500'
        } else {
            status = 'working'
            statusLabel = `En service depuis ${(activePointage.heure_arrivee as string)?.slice(0, 5)}`
            statusColor = 'bg-green-500'
        }
        currentShift = activePointage.shift as string || ''
    } else if (lastPointage && lastPointage.heure_depart) {
        // Has finished a shift today
        status = 'finished'
        statusLabel = `Shift termine (${(lastPointage.shift as string) || 'N/A'})`
        statusColor = 'bg-blue-500'
        currentShift = lastPointage.shift as string || ''
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-2xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Bonjour, {collaborateur.prenom}
                        </h1>
                        <p className="text-gray-500 dark:text-slate-400 capitalize">{dateString}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Notifications collaborateurId={collaborateurId} />
                        <Link href="/badgeuse">
                            <Button variant="outline" size="sm" className="border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">
                                <LogOut className="w-4 h-4 mr-2" />
                                Quitter
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Status Card */}
                <Card className="glass-card bg-white/50 dark:bg-slate-900/50 border-none">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl ${statusColor} flex items-center justify-center shadow-lg shadow-${statusColor.split('-')[1]}-500/20`}>
                                    <Clock className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="text-gray-900 dark:text-white font-semibold text-lg">{statusLabel}</p>
                                    <p className="text-gray-500 dark:text-slate-400 text-sm">
                                        Il est <span className="font-mono font-bold">{timeString}</span>
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className="bg-white/30 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-300 backdrop-blur-md">
                                {collaborateur.role}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Clock Actions */}
                <Suspense fallback={<Skeleton className="h-40 bg-slate-700 rounded-3xl" />}>
                    <ClockActions
                        collaborateurId={collaborateurId}
                        restaurantId={getRestaurantId(collaborateur as Record<string, unknown>)}
                        currentStatus={status}
                        pointageId={activePointage?.id as string | undefined}
                        currentShift={currentShift}
                        hasActivePause={activePause}
                        usedShifts={usedShifts}
                    />
                </Suspense>

                {/* Quick Actions - Unified Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link href={`/badgeuse/planning?id=${collaborateurId}`}>
                        <Card className="glass-card bg-white/50 dark:bg-slate-900/50 border-none hover:bg-white/60 dark:hover:bg-slate-900/60 hover:translate-y-[-4px] hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
                                <div className="w-16 h-16 rounded-3xl bg-purple-500/10 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                                    <Calendar className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                    <p className="text-slate-900 dark:text-white font-bold text-lg">Planning</p>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Voir mon emploi du temps</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={`/badgeuse/checklists?id=${collaborateurId}`}>
                        <Card className="glass-card bg-white/50 dark:bg-slate-900/50 border-none hover:bg-white/60 dark:hover:bg-slate-900/60 hover:translate-y-[-4px] hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
                                <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                                    <ListChecks className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-slate-900 dark:text-white font-bold text-lg">Protocoles</p>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Checklists & Hygiène</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={`/badgeuse/absences?id=${collaborateurId}`}>
                        <Card className="glass-card bg-white/50 dark:bg-slate-900/50 border-none hover:bg-white/60 dark:hover:bg-slate-900/60 hover:translate-y-[-4px] hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
                                <div className="w-16 h-16 rounded-3xl bg-orange-500/10 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                                    <FileText className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <p className="text-slate-900 dark:text-white font-bold text-lg">Absences</p>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Demander un congé</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

            </div>
        </div>
    )
}
