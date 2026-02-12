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
import { Textarea } from '@/components/ui/textarea'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

export function MenuDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const data = {
            nom: formData.get('nom'),
            description: formData.get('description'),
            prix: Number(formData.get('prix')),
            disponible: true
        }

        try {
            const response = await fetch('/api/admin/menu', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (response.ok) {
                toast.success('Plat ajoute au menu')
                setOpen(false)
                router.refresh()
            } else {
                toast.error('Erreur lors de l\'ajout')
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
                    Ajouter un plat
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] glass-card border-none text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle>Ajouter un plat</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nom">Nom du plat</Label>
                        <Input id="nom" name="nom" required className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="prix">Prix (€)</Label>
                        <Input id="prix" name="prix" type="number" step="0.5" required className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description (Ingredients)</Label>
                        <Textarea id="description" name="description" className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="flex justify-end gap-3 mt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                            {loading ? 'Ajout...' : 'Ajouter'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
