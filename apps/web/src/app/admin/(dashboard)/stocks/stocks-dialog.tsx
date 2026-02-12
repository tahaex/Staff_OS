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

export function StocksDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const data = {
            nom: formData.get('nom'),
            categorie: formData.get('categorie'),
            quantite_actuelle: Number(formData.get('quantite')),
            unite: formData.get('unite'),
            seuil_alerte: Number(formData.get('seuil')),
            actif: true
        }

        try {
            const response = await fetch('/api/admin/stocks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (response.ok) {
                toast.success('Article ajoute au stock')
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
                    Ajouter Article
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle>Ajouter au Stock</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nom">Nom de l'article</Label>
                        <Input id="nom" name="nom" required className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="categorie">Categorie</Label>
                            <Select name="categorie" defaultValue="Frais">
                                <SelectTrigger className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                                    <SelectValue placeholder="Categorie" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Frais">Frais</SelectItem>
                                    <SelectItem value="Sec">Sec</SelectItem>
                                    <SelectItem value="Boisson">Boisson</SelectItem>
                                    <SelectItem value="Emballage">Emballage</SelectItem>
                                    <SelectItem value="Entretien">Entretien</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="unite">Unité</Label>
                            <Select name="unite" defaultValue="unite">
                                <SelectTrigger className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                                    <SelectValue placeholder="Unité" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unite">Unité</SelectItem>
                                    <SelectItem value="kg">Kg</SelectItem>
                                    <SelectItem value="l">Litre</SelectItem>
                                    <SelectItem value="boite">Boite</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="quantite">Quantite Initiale</Label>
                            <Input id="quantite" name="quantite" type="number" step="0.01" required className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="seuil">Seuil Alerte</Label>
                            <Input id="seuil" name="seuil" type="number" step="0.01" required className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700" />
                        </div>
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
