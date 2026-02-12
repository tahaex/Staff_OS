'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

export function ChecklistDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const data = {
            nom: formData.get('nom'),
            frequence: formData.get('frequence'),
            actif: true,
            ordre: 0
        }

        try {
            const response = await fetch('/api/admin/checklists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (response.ok) {
                toast.success('Checklist creee')
                setOpen(false)
                router.refresh()
            } else {
                toast.error('Erreur creation')
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Creer Checklist
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] glass-card border-none text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle>Nouvelle Checklist</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nom">Nom de la Checklist</Label>
                        <Input id="nom" name="nom" placeholder="Ex: Ouverture Cuisine" required className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="frequence">Frequence</Label>
                        <Select name="frequence" defaultValue="quotidien">
                            <SelectTrigger className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400">
                                <SelectValue placeholder="Frequence" />
                            </SelectTrigger>
                            <SelectContent className="glass-card border-none">
                                <SelectItem value="quotidien">Quotidien</SelectItem>
                                <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                                <SelectItem value="mensuel">Mensuel</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end gap-3 mt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                            {loading ? 'Creation...' : 'Creer'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
