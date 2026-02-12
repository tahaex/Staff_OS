'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'

interface EditPointageDialogProps {
    pointage: {
        id: string
        date_travail: string
        heure_arrivee: string
        heure_depart: string | null
        shift: string
    }
}

export function EditPointageDialog({ pointage }: EditPointageDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [arrivee, setArrivee] = useState(pointage.heure_arrivee?.substring(0, 5) || '')
    const [depart, setDepart] = useState(pointage.heure_depart?.substring(0, 5) || '')
    const router = useRouter()

    const handleSave = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/admin/pointages/edit', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: pointage.id,
                    heure_arrivee: arrivee + ':00',
                    heure_depart: depart ? depart + ':00' : null
                }),
            })

            if (response.ok) {
                toast.success('Pointage modifie')
                setOpen(false)
                router.refresh()
            } else {
                const data = await response.json()
                toast.error(data.error || 'Erreur')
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
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Pencil className="w-4 h-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-none text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle>
                        Modifier Pointage
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="text-sm text-gray-500 dark:text-slate-400">
                        Date: {new Date(pointage.date_travail).toLocaleDateString('fr-FR')} | Shift: {pointage.shift}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Heure Arrivee</Label>
                            <Input
                                type="time"
                                value={arrivee}
                                onChange={(e) => setArrivee(e.target.value)}
                                className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Heure Depart</Label>
                            <Input
                                type="time"
                                value={depart}
                                onChange={(e) => setDepart(e.target.value)}
                                className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                            className="border-gray-300 dark:border-slate-600"
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
