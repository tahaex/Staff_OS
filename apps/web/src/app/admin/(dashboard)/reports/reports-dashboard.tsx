'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts'
import { Users, AlertTriangle, Clock, CalendarOff } from 'lucide-react'

interface ReportsDashboardProps {
    data: {
        employees: { total: number, active: number }
        stocks: { low: number, chart: { name: string, value: number }[] }
        absences: { pending: number, chart: { name: string, value: number }[] }
        labor: { chart: { date: string, hours: number }[] }
    }
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export function ReportsDashboard({ data }: ReportsDashboardProps) {
    if (!data) return <div>Chargement...</div>

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="glass-card border-none">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            Total Employes
                        </CardTitle>
                        <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{data.employees?.total || 0}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            dont {data.employees?.active || 0} actifs
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-none">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            Alertes Stock
                        </CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">{data.stocks?.low || 0}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Articles sous seuil
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-none">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            Absences en Attente
                        </CardTitle>
                        <CalendarOff className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{data.absences?.pending || 0}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            A valider
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-none">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            Heures (7j)
                        </CardTitle>
                        <Clock className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            {data.labor?.chart.reduce((acc, curr) => acc + curr.hours, 0).toFixed(1)} h
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Cumul semaine
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-card border-none pb-4">
                    <CardHeader>
                        <CardTitle className="text-slate-900 dark:text-white">Stocks par Categorie</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.stocks?.chart}>
                                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                                    <XAxis dataKey="name" fontSize={12} stroke="#888888" />
                                    <YAxis fontSize={12} stroke="#888888" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', backdropFilter: 'blur(4px)' }}
                                    />
                                    <Bar dataKey="value" fill="#8884d8" name="Nombre d'articles" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-none pb-4">
                    <CardHeader>
                        <CardTitle className="text-slate-900 dark:text-white">Repairtition des Absences</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.absences?.chart}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {data.absences?.chart?.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', backdropFilter: 'blur(4px)' }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 2 */}
            <Card className="glass-card border-none pb-4">
                <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-white">Heures de Travail (Semaine)</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.labor?.chart}>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(str) => new Date(str).toLocaleDateString('fr-FR', { weekday: 'short' })}
                                    fontSize={12}
                                    stroke="#888888"
                                />
                                <YAxis fontSize={12} stroke="#888888" />
                                <Tooltip
                                    labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR')}
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', backdropFilter: 'blur(4px)' }}
                                />
                                <Bar dataKey="hours" fill="#82ca9d" name="Heures travaillées" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
