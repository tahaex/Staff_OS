'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, X, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

interface Absence {
    id: string
    date_debut: string
    date_fin: string
    type_absence: string
    motif: string
    statut: string
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

interface AbsencesTableProps {
    absences: Absence[]
}

const typeLabels: Record<string, string> = {
    'conges': 'Congé payé',
    'maladie': 'Maladie',
    'personnel': 'Personnel',
    'formation': 'Formation',
    'autre': 'Autre'
}

export function AbsencesTable({ absences }: AbsencesTableProps) {
    const [loading, setLoading] = useState<string | null>(null)
    const router = useRouter()

    const handleAction = async (absenceId: string, statut: 'approuve' | 'refuse') => {
        setLoading(absenceId)
        try {
            const response = await fetch('/api/admin/absences', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: absenceId,
                    statut
                }),
            })

            if (response.ok) {
                toast.success(statut === 'approuve' ? 'Absence approuvee' : 'Absence refusee')
                router.refresh()
            } else {
                const data = await response.json()
                toast.error(data.error || 'Erreur')
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setLoading(null)
        }
    }

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short'
        })
    }

    const getStatusBadge = (statut: string) => {
        switch (statut) {
            case 'en_attente':
                return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500">En attente</Badge>
            case 'approuve':
                return <Badge className="bg-green-500/20 text-green-400 border-green-500">Approuve</Badge>
            case 'refuse':
                return <Badge className="bg-red-500/20 text-red-400 border-red-500">Refuse</Badge>
            default:
                return <Badge variant="outline">{statut}</Badge>
        }
    }

    const calculateDays = (debut: string, fin: string) => {
        const start = new Date(debut)
        const end = new Date(fin)
        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
        return diff + ' j'
    }

    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Employe</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Type</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Dates</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Duree</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Motif</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300 text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {absences.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={7} className="text-center text-slate-500 dark:text-slate-400 py-8">
                            Aucune absence
                        </TableCell>
                    </TableRow>
                ) : (
                    absences.map((absence) => (
                        <TableRow key={absence.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="text-slate-900 dark:text-white font-medium">
                                {absence.collaborateur_id?.prenom} {absence.collaborateur_id?.nom}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {typeLabels[absence.type_absence] || absence.type_absence}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {formatDate(absence.date_debut)} → {formatDate(absence.date_fin)}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {calculateDays(absence.date_debut, absence.date_fin)}
                            </TableCell>
                            <TableCell className="text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                                {absence.motif || '-'}
                            </TableCell>
                            <TableCell>
                                {getStatusBadge(absence.statut)}
                            </TableCell>
                            <TableCell className="text-right">
                                {absence.statut === 'en_attente' && (
                                    <div className="flex gap-2 justify-end">
                                        <Button
                                            size="sm"
                                            className="bg-green-600 hover:bg-green-700"
                                            onClick={() => handleAction(absence.id, 'approuve')}
                                            disabled={loading === absence.id}
                                        >
                                            {loading === absence.id ? (
                                                <MoreHorizontal className="w-4 h-4 animate-pulse" />
                                            ) : (
                                                <Check className="w-4 h-4" />
                                            )}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="border-red-500 text-red-500 hover:bg-red-500/20"
                                            onClick={() => handleAction(absence.id, 'refuse')}
                                            disabled={loading === absence.id}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )}
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
