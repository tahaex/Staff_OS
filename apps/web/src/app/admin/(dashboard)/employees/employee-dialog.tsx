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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { UserPlus, Pencil } from 'lucide-react'
import { toast } from 'sonner'

interface Employee {
    id?: string
    prenom: string
    nom: string
    email: string
    telephone: string
    role: string
    statut: string
    code_pin?: string
}

interface EmployeeDialogProps {
    employee?: Employee
    mode: 'add' | 'edit'
}

export function EmployeeDialog({ employee, mode }: EmployeeDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState<Employee>({
        prenom: employee?.prenom || '',
        nom: employee?.nom || '',
        email: employee?.email || '',
        telephone: employee?.telephone || '',
        role: employee?.role || 'equipier',
        statut: employee?.statut || 'actif',
        code_pin: ''
    })
    const router = useRouter()

    // Reset form when opening or changing entry
    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen)
        if (newOpen) {
            setForm({
                prenom: employee?.prenom || '',
                nom: employee?.nom || '',
                email: employee?.email || '',
                telephone: employee?.telephone || '',
                role: employee?.role || 'equipier',
                statut: employee?.statut || 'actif',
                code_pin: ''
            })
        }
    }

    const handleSave = async () => {
        if (!form.prenom || !form.nom) {
            toast.error('Prenom et nom sont requis')
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/admin/employees', {
                method: mode === 'add' ? 'POST' : 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mode === 'add' ? form : { ...form, id: employee?.id }),
            })

            if (response.ok) {
                toast.success(mode === 'add' ? 'Employe cree' : 'Employe modifie')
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

    const handleDelete = async () => {
        if (!confirm('Etes-vous sur de vouloir supprimer cet employe ?')) return

        setLoading(true)
        try {
            const response = await fetch(`/api/admin/employees?id=${employee?.id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                toast.success('Employe supprime')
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
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {mode === 'add' ? (
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Ajouter Employe
                    </Button>
                ) : (
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
                        <Pencil className="w-4 h-4 text-slate-500 hover:text-blue-500" />
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="glass-card border-none max-w-md text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle>
                        {mode === 'add' ? 'Nouvel Employe' : 'Modifier Employe'}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Prenom *</Label>
                            <Input
                                value={form.prenom}
                                onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                                className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Nom *</Label>
                            <Input
                                value={form.nom}
                                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                                className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-slate-700 dark:text-slate-300">Email</Label>
                        <Input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-slate-700 dark:text-slate-300">Telephone</Label>
                        <Input
                            value={form.telephone}
                            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                            className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                        />
                    </div>
                    {mode === 'add' && (
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Code PIN (4 chiffres)</Label>
                            <Input
                                type="text"
                                maxLength={4}
                                value={form.code_pin}
                                onChange={(e) => setForm({ ...form, code_pin: e.target.value.replace(/\D/g, '') })}
                                placeholder="1234"
                                className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400"
                            />
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Role</Label>
                            <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                                <SelectTrigger className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="glass-card border-none">
                                    <SelectItem value="equipier">Equipier</SelectItem>
                                    <SelectItem value="responsable">Responsable</SelectItem>
                                    <SelectItem value="manager">Manager</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 dark:text-slate-300">Statut</Label>
                            <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v })}>
                                <SelectTrigger className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="glass-card border-none">
                                    <SelectItem value="actif">Actif</SelectItem>
                                    <SelectItem value="inactif">Inactif</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                        {mode === 'edit' ? (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleDelete}
                                disabled={loading}
                                className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-none shadow-none"
                            >
                                Supprimer
                            </Button>
                        ) : (
                            <div></div>
                        )}

                        <div className="flex gap-2">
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
                </div>
            </DialogContent>
        </Dialog>
    )
}
