import { cookies } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, CalendarOff, Users, CheckCircle } from 'lucide-react'
import { createDirectus, rest, readItems, aggregate, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

// ... imports
import { WeeklyHoursChart } from './weekly-hours-chart'
import { EmployeesStatusChart } from './employees-chart'

// Helper to get last 7 days range
function getLast7Days() {
    const dates = []
    for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        dates.push(d.toISOString().split('T')[0])
    }
    return dates
}

async function getStats() {
    const today = new Date().toISOString().split('T')[0]
    const last7Days = getLast7Days()

    try {
        // Get today's pointages count
        const pointages = await directus.request(
            readItems('rh_pointages', {
                filter: { date_travail: { _eq: today } },
                limit: -1
            })
        )

        // Get last 7 days pointages for chart
        const weeklyPointages = await directus.request(
            readItems('rh_pointages', {
                filter: {
                    _and: [
                        { date_travail: { _gte: last7Days[0] } },
                        { date_travail: { _lte: last7Days[6] } }
                    ]
                },
                fields: ['date_travail', 'heure_arrivee', 'heure_depart'],
                limit: -1
            })
        )

        // Process weekly data
        const weeklyData = last7Days.map(date => {
            const dayPointages = weeklyPointages.filter((p: any) => p.date_travail === date)
            const totalHours = dayPointages.reduce((acc: number, p: any) => {
                if (!p.heure_arrivee || !p.heure_depart) return acc

                const start = new Date(`2000-01-01T${p.heure_arrivee}`)
                const end = new Date(`2000-01-01T${p.heure_depart}`)
                let diff = (end.getTime() - start.getTime()) / 1000 / 60 / 60
                if (diff < 0) diff += 24

                return acc + diff
            }, 0)

            return {
                day: new Date(date).toLocaleDateString('fr-FR', { weekday: 'short' }),
                hours: Math.round(totalHours * 10) / 10
            }
        })

        // Get pending absences
        const absences = await directus.request(
            readItems('rh_absences', {
                filter: { statut: { _eq: 'en_attente' } },
                limit: -1
            })
        )

        // Get all employees for status chart
        const employees = await directus.request(
            readItems('collaborateurs', {
                limit: -1,
                fields: ['statut']
            })
        )

        const activeEmployees = employees?.filter((e: any) => e.statut === 'actif').length || 0

        return {
            todayPointages: pointages?.length || 0,
            pendingAbsences: absences?.length || 0,
            activeEmployees: activeEmployees,
            totalEmployees: employees?.length || 0,
            completedToday: pointages?.filter((p: { heure_depart?: string }) => p.heure_depart).length || 0,
            weeklyData
        }
    } catch (error) {
        console.error('Stats error:', error)
        return {
            todayPointages: 0,
            pendingAbsences: 0,
            activeEmployees: 0,
            totalEmployees: 0,
            completedToday: 0,
            weeklyData: []
        }
    }
}

export default async function AdminDashboardPage() {
    const stats = await getStats()
    const today = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })

    const statCards = [
        {
            title: 'Pointages aujourd\'hui',
            value: stats.todayPointages,
            icon: Clock,
            color: 'bg-blue-500'
        },
        {
            title: 'Absences en attente',
            value: stats.pendingAbsences,
            icon: CalendarOff,
            color: 'bg-orange-500'
        },
        {
            title: 'Employes actifs',
            value: stats.activeEmployees,
            icon: Users,
            color: 'bg-green-500'
        },
        {
            title: 'Shifts termines',
            value: stats.completedToday,
            icon: CheckCircle,
            color: 'bg-purple-500'
        }
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
                <p className="text-gray-500 dark:text-slate-400 capitalize">{today}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="glass-card bg-white/50 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{stat.title}</p>
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                                </div>
                                <div className={`w-12 h-12 ${stat.color} bg-opacity-90 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center transform group-hover:scale-110 transition-transform`}>
                                    <stat.icon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
                <div className="lg:col-span-4 h-[400px]">
                    <WeeklyHoursChart data={stats.weeklyData} />
                </div>
                <div className="lg:col-span-3 h-[400px]">
                    <EmployeesStatusChart activeCount={stats.activeEmployees} totalCount={stats.totalEmployees} />
                </div>
            </div>

            {/* Quick Actions */}
            <Card className="glass-card bg-white/50 dark:bg-white/5">
                <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-white text-xl">Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <a href="/admin/pointages" className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/10 transition-all text-center border border-white/40 dark:border-white/5 group shadow-sm hover:shadow-md hover:-translate-y-1">
                        <Clock className="w-8 h-8 text-blue-500 dark:text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-slate-700 dark:text-white font-medium">Valider pointages</p>
                    </a>
                    <a href="/admin/absences" className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/10 transition-all text-center border border-white/40 dark:border-white/5 group shadow-sm hover:shadow-md hover:-translate-y-1">
                        <CalendarOff className="w-8 h-8 text-orange-500 dark:text-orange-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-slate-700 dark:text-white font-medium">Gérer absences</p>
                    </a>
                    <a href="/admin/employees" className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/10 transition-all text-center border border-white/40 dark:border-white/5 group shadow-sm hover:shadow-md hover:-translate-y-1">
                        <Users className="w-8 h-8 text-green-500 dark:text-green-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-slate-700 dark:text-white font-medium">Voir employés</p>
                    </a>
                    <a href="/badgeuse" className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/10 transition-all text-center border border-white/40 dark:border-white/5 group shadow-sm hover:shadow-md hover:-translate-y-1">
                        <CheckCircle className="w-8 h-8 text-purple-500 dark:text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-slate-700 dark:text-white font-medium">Badgeuse</p>
                    </a>
                </CardContent>
            </Card>
        </div>
    )
}
