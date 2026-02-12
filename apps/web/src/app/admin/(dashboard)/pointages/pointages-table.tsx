'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { EditPointageDialog } from './edit-pointage-dialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

interface Pointage {
    id: string
    date_travail: string
    heure_arrivee: string
    heure_depart: string | null
    shift: string
    statut: string
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

interface PointagesTableProps {
    pointages: Pointage[]
}

export function PointagesTable({ pointages }: PointagesTableProps) {
    const [loading, setLoading] = useState<string | null>(null)
    const router = useRouter()

    const handleValidate = async (pointageId: string) => {
        setLoading(pointageId)
        try {
            const response = await fetch('/api/admin/pointages', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: pointageId,
                    statut: 'valide'
                }),
            })

            if (response.ok) {
                toast.success('Pointage valide')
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
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        })
    }

    const formatTime = (timeStr: string | null) => {
        if (!timeStr) return '-'
        return timeStr.slice(0, 5)
    }

    const getStatusBadge = (statut: string) => {
        switch (statut) {
            case 'en_cours':
                return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500">En cours</Badge>
            case 'termine':
                return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500">Termine</Badge>
            case 'valide':
                return <Badge className="bg-green-500/20 text-green-400 border-green-500">Valide</Badge>
            default:
                return <Badge variant="outline">{statut}</Badge>
        }
    }

    const calculateHours = (arrivee: string, depart: string | null) => {
        if (!depart) return '-'
        const [ah, am] = arrivee.split(':').map(Number)
        const [dh, dm] = depart.split(':').map(Number)
        const hours = (dh * 60 + dm - ah * 60 - am) / 60
        return hours.toFixed(1) + 'h'
    }

    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Date</TableHead>
                    <TableHead className="text-slate-900 dark:text-white">Employe</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Shift</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Arrivee</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Depart</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Heures</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300 text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {pointages.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={8} className="text-center text-slate-500 dark:text-slate-400 py-8">
                            Aucun pointage
                        </TableCell>
                    </TableRow>
                ) : (
                    pointages.map((pointage) => (
                        <TableRow key={pointage.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="text-slate-900 dark:text-white">
                                {formatDate(pointage.date_travail)}
                            </TableCell>
                            <TableCell className="text-slate-900 dark:text-white font-medium">
                                {pointage.collaborateur_id?.prenom} {pointage.collaborateur_id?.nom}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300 capitalize">
                                {pointage.shift || '-'}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {formatTime(pointage.heure_arrivee)}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {formatTime(pointage.heure_depart)}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {calculateHours(pointage.heure_arrivee, pointage.heure_depart)}
                            </TableCell>
                            <TableCell>
                                {getStatusBadge(pointage.statut)}
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex gap-1 justify-end">
                                    <EditPointageDialog pointage={pointage} />
                                    {pointage.statut === 'termine' && (
                                        <Button
                                            size="sm"
                                            className="bg-green-600 hover:bg-green-700"
                                            onClick={() => handleValidate(pointage.id)}
                                            disabled={loading === pointage.id}
                                        >
                                            {loading === pointage.id ? (
                                                <MoreHorizontal className="w-4 h-4 animate-pulse" />
                                            ) : (
                                                <>
                                                    <Check className="w-4 h-4 mr-1" />
                                                    Valider
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
