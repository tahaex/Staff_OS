import { ChecklistReports } from '@/app/admin/(dashboard)/checklists/checklist-reports'
import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { ListChecks } from 'lucide-react'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

async function getChecklistReports() {
    try {
        const reports = await directus.request(
            readItems('checklist_executions', {
                fields: ['*.*'],
                sort: ['-date_execution'],
                limit: 50
            })
        )
        // Flatter structure slightly for cleaner component usage if needed
        return reports.map(r => ({
            id: r.id,
            date_execution: r.date_execution,
            statut: r.statut,
            score_conformite: r.score_conformite,
            modele: r.modele_id, // Directus returns object due to fields request
            collaborateur: r.executee_par,
            commentaire: r.commentaire
        }))
    } catch (error) {
        console.error('Error fetching reports:', JSON.stringify(error, null, 2))
        return []
    }
}

export default async function ReportsPage() {
    const reports = await getChecklistReports()

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <ListChecks className="w-8 h-8 text-blue-600" />
                    Rapports Checklists
                </h1>
                <p className="text-slate-500">Suivi des exécutions et conformité.</p>
            </div>

            <ChecklistReports reports={reports} />
        </div>
    )
}
