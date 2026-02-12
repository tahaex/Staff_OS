import { ReportsDashboard } from './reports-dashboard'

async function getStats() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/reports`, {
            cache: 'no-store'
        })
        if (!res.ok) return null
        const json = await res.json()
        return json.stats
    } catch {
        return null
    }
}

export default async function ReportsPage() {
    const stats = await getStats()

    if (!stats) {
        return <div className="p-8">Erreur de chargement des statistiques.</div>
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Rapports & Statistiques</h1>
            <p className="text-gray-500 dark:text-slate-400">Vue d'ensemble de l'activite du restaurant.</p>

            <ReportsDashboard data={stats} />
        </div>
    )
}
