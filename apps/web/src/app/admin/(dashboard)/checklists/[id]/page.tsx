import { ChecklistItemsManager } from '../checklist-items-manager'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

async function getChecklist(id: string) {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/checklists/${id}`, {
            cache: 'no-store'
        })
        if (!res.ok) return null
        return res.json()
    } catch {
        return null
    }
}

export default async function ChecklistDetailsPage({ params }: { params: { id: string } }) {
    const model = await getChecklist(params.id)

    if (!model) return <div>Checklist introuvable</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/checklists">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{model.nom}</h1>
                    <p className="text-gray-500">{model.frequence} - {model.active ? 'Actif' : 'Inactif'}</p>
                </div>
            </div>

            <ChecklistItemsManager model={model} />
        </div>
    )
}
