import { ChecklistFiller } from './checklist-filler'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChecklistModel } from '@/types/checklists'
import { ListChecks } from 'lucide-react'

async function getAvailableChecklists() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/badgeuse/checklists`, {
            cache: 'no-store'
        })
        if (!res.ok) return []
        return res.json()
    } catch {
        return []
    }
}

interface ChecklistsPageProps {
    searchParams: Promise<{ id?: string }>
}

export default async function BadgeuseChecklistsPage({ searchParams }: ChecklistsPageProps) {
    const params = await searchParams
    const collaborateurId = params.id
    const models: ChecklistModel[] = await getAvailableChecklists()

    if (!collaborateurId) {
        return (
            <Card className="glass-card border-none max-w-lg mx-auto mt-20 text-center p-8">
                <CardContent>
                    <p className="text-red-500 mb-4">Erreur : Identifiant collaborateur manquant.</p>
                    <a href="/badgeuse" className="text-blue-500 hover:underline">Retour à l'accueil</a>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="min-h-screen p-6 space-y-8">
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-400 dark:to-cyan-400 flex items-center gap-3">
                        <ListChecks className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                        Protocoles & Checklists
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">
                        Gérez les ouvertures, fermetures et contrôles d'hygiène.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <a href={`/badgeuse/dashboard?id=${collaborateurId}`} className="px-4 py-2 rounded-xl bg-slate-200/50 hover:bg-slate-300/50 dark:bg-slate-800/50 dark:hover:bg-slate-700/50 backdrop-blur-md transition-colors text-slate-700 dark:text-slate-300 font-medium">
                        Retour au Dashboard
                    </a>
                </div>
            </header>

            {models.length === 0 ? (
                <Card className="glass-card border-none border-dashed border-2 border-slate-300/50">
                    <CardContent className="flex flex-col items-center justify-center p-12 text-slate-500 gap-4">
                        <ListChecks className="w-12 h-12 opacity-50" />
                        <p className="text-lg">Aucune checklist active pour le moment.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {models.map(model => (
                        <ChecklistFiller key={model.id} model={model} collaborateurId={collaborateurId} />
                    ))}
                </div>
            )}
        </div>
    )
}
