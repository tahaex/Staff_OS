import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Clock, TrendingUp, Users } from 'lucide-react'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface Pointage {
    id: string
    date_travail: string
    heure_arrivee: string
    heure_depart: string | null
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

async function getWeeklyData() {
    // Get current week's Monday
    const now = new Date()
    const monday = new Date(now)
    monday.setDate(now.getDate() - now.getDay() + 1)
    const weekStart = monday.toISOString().split('T')[0]
    const weekEnd = now.toISOString().split('T')[0]

    try {
        const pointages = await directus.request(
            readItems('rh_pointages', {
                fields: [
                    'id',
                    'date_travail',
                    'heure_arrivee',
                    'heure_depart',
                    'collaborateur_id.id',
                    'collaborateur_id.prenom',
                    'collaborateur_id.nom'
                ],
                filter: {
                    date_travail: {
                        _gte: weekStart,
                        _lte: weekEnd
                    },
                    heure_depart: { _nnull: true }
                },
                limit: 500
            })
        )
        return { pointages: pointages as Pointage[], weekStart, weekEnd }
    } catch (error) {
        console.error('Error:', error)
        return { pointages: [], weekStart, weekEnd }
    }
}

function calculateHours(arrivee: string, depart: string | null): number {
    if (!depart) return 0
    const [ah, am] = arrivee.split(':').map(Number)
    const [dh, dm] = depart.split(':').map(Number)
    return (dh * 60 + dm - ah * 60 - am) / 60
}

export default async function HoursPage() {
    const { pointages, weekStart, weekEnd } = await getWeeklyData()

    // Group by employee
    const employeeHours: Record<string, { name: string; hours: number; shifts: number }> = {}

    pointages.forEach(p => {
        const hours = calculateHours(p.heure_arrivee, p.heure_depart)
        const id = p.collaborateur_id?.id || 'unknown'
        const name = `${p.collaborateur_id?.prenom || ''} ${p.collaborateur_id?.nom || ''}`.trim() || 'Inconnu'

        if (!employeeHours[id]) {
            employeeHours[id] = { name, hours: 0, shifts: 0 }
        }
        employeeHours[id].hours += hours
        employeeHours[id].shifts += 1
    })

    const employees = Object.values(employeeHours).sort((a, b) => b.hours - a.hours)
    const totalHours = employees.reduce((sum, e) => sum + e.hours, 0)
    const totalShifts = employees.reduce((sum, e) => sum + e.shifts, 0)

    const formatWeek = () => {
        const start = new Date(weekStart)
        const end = new Date(weekEnd)
        return `${start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Heures Hebdomadaires</h1>
                <p className="text-gray-500 dark:text-slate-400">Semaine du {formatWeek()}</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="glass-card border-none">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <Clock className="w-6 h-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">Total Heures</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalHours.toFixed(1)}h</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-none">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">Total Shifts</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalShifts}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-none">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                <Users className="w-6 h-6 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">Employes</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{employees.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Employee Hours Table */}
            <Card className="glass-card border-none">
                <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-white">Heures par Employe</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                                <TableHead className="text-slate-700 dark:text-slate-300">Employe</TableHead>
                                <TableHead className="text-slate-700 dark:text-slate-300">Shifts</TableHead>
                                <TableHead className="text-slate-700 dark:text-slate-300">Heures</TableHead>
                                <TableHead className="text-slate-700 dark:text-slate-300">Moyenne/Shift</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {employees.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-gray-500 dark:text-slate-400 py-8">
                                        Aucune donnee cette semaine
                                    </TableCell>
                                </TableRow>
                            ) : (
                                employees.map((employee, idx) => (
                                    <TableRow key={idx} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                                        <TableCell className="text-slate-900 dark:text-white font-medium">
                                            {employee.name}
                                        </TableCell>
                                        <TableCell className="text-slate-600 dark:text-slate-300">
                                            {employee.shifts}
                                        </TableCell>
                                        <TableCell>
                                            <Badge className="bg-blue-500/20 text-blue-500 border-blue-500">
                                                {employee.hours.toFixed(1)}h
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-slate-600 dark:text-slate-300">
                                            {(employee.hours / employee.shifts).toFixed(1)}h
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
