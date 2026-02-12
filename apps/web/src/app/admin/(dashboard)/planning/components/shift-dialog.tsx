'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Shift, Employee } from './types'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'

interface ShiftDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialDate?: string
    shift?: Shift
    onSave: (shift: Partial<Shift>) => Promise<void>
    onDelete: (id: string) => Promise<void>
}

export function ShiftDialog({ open, onOpenChange, initialDate, shift, onSave, onDelete }: ShiftDialogProps) {
    const [loading, setLoading] = useState(false)
    const [employees, setEmployees] = useState<Employee[]>([])

    // Form State
    const [collaboratorId, setCollaboratorId] = useState('')
    const [date, setDate] = useState('')
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')

    // Fetch employees on mount
    useEffect(() => {
        if (open) {
            fetch('/api/admin/employees?limit=100').then(res => res.json()).then(data => {
                if (Array.isArray(data)) setEmployees(data)
            })
        }
    }, [open])

    // Reset or populate form
    useEffect(() => {
        if (open) {
            if (shift) {
                setCollaboratorId(typeof shift.collaborateur_id === 'object' ? shift.collaborateur_id.id : shift.collaborateur_id)
                setDate(shift.date_travail)
                setStartTime(shift.heure_arrivee ? shift.heure_arrivee.slice(0, 5) : '')
                setEndTime(shift.heure_depart ? shift.heure_depart.slice(0, 5) : '')
            } else {
                setCollaboratorId('')
                setDate(initialDate || new Date().toISOString().split('T')[0])
                setStartTime('09:00')
                setEndTime('17:00')
            }
        }
    }, [open, shift, initialDate])

    const handleSubmit = async () => {
        if (!collaboratorId || !date || !startTime) {
            toast.error('Veuillez remplir les champs obligatoires')
            return
        }

        setLoading(true)
        try {
            await onSave({
                id: shift?.id,
                collaborateur_id: collaboratorId,
                date_travail: date,
                heure_arrivee: startTime,
                heure_depart: endTime || null
            })
            onOpenChange(false)
        } catch (error) {
            console.error(error)
            toast.error('Erreur lors de l\'enregistrement')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!shift?.id) return
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce shift ?')) return

        setLoading(true)
        try {
            await onDelete(shift.id)
            onOpenChange(false)
        } catch {
            toast.error('Erreur lors de la suppression')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{shift ? 'Modifier le shift' : 'Nouveau shift'}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label>Collaborateur</Label>
                        <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={collaboratorId}
                            onChange={(e) => setCollaboratorId(e.target.value)}
                            disabled={!!shift} // Disable changing employee on edit for simplicity
                        >
                            <option value="">Sélectionner un employé</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-2">
                        <Label>Date</Label>
                        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Début</Label>
                            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label>Fin</Label>
                            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                        </div>
                    </div>
                </div>
                <DialogFooter className="flex justify-between sm:justify-between">
                    {shift && (
                        <Button variant="destructive" size="icon" onClick={handleDelete} disabled={loading}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                        <Button onClick={handleSubmit} disabled={loading}>{loading ? '...' : 'Enregistrer'}</Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
