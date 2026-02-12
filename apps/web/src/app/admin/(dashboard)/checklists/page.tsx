import { ChecklistList } from './checklist-list'
import { ChecklistDialog } from './checklist-dialog'

async function getChecklists() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/checklists`, {
            cache: 'no-store'
        })
        if (!res.ok) return []
        return res.json()
    } catch {
        return []
    }
}

export default async function ChecklistsPage() {
    const models = await getChecklists()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Checklists & Hygiene</h1>
                    <p className="text-gray-500 dark:text-slate-400">Gerez les protocoles de nettoyage et standards.</p>
                </div>
                <div className="flex gap-2">
                    <a href="/admin/checklists/reports" className="px-4 py-2 rounded-lg bg-white/50 hover:bg-white/80 dark:bg-slate-800/50 dark:hover:bg-slate-700/50 transition-colors text-sm font-medium border border-slate-200 dark:border-slate-700">
                        Voir les Rapports
                    </a>
                    <ChecklistDialog />
                </div>
            </div>

            <div className="glass-card border-none">
                <ChecklistList models={models} />
            </div>
        </div>
    )
}
