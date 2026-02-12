'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CheckCircle2, XCircle, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Trash2, Pencil, Save, X } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface ChecklistReport {
    id: string
    date_execution: string
    modele: { nom: string; shift: string }
    collaborateur: { prenom: string; nom: string }
    statut: string
    commentaire?: string
    score_conformite: number
    checklist_reponses: any[]
}

interface ChecklistReportsProps {
    reports: ChecklistReport[]
}

export function ChecklistReports({ reports }: ChecklistReportsProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editComment, setEditComment] = useState('')
    const router = useRouter()

    const startEdit = (report: ChecklistReport) => {
        setEditingId(report.id)
        setEditComment(report.commentaire || '')
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditComment('')
    }

    const saveEdit = async (id: string) => {
        try {
            const res = await fetch('/api/badgeuse/checklists', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id,
                    commentaire: editComment
                })
            })

            if (res.ok) {
                toast.success('Rapport mis à jour')
                setEditingId(null)
                router.refresh()
            } else {
                toast.error('Erreur mise à jour')
            }
        } catch (e) {
            toast.error('Erreur connexion')
        }
    }

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation() // Prevent row click events
        // if (!confirm('Voulez-vous vraiment supprimer ce rapport ? Cela annulera la validation pour l\'employé.')) return

        setIsDeleting(true)
        toast.loading('Suppression en cours...', { id: 'delete-toast' }) // Immediate visual feedback

        try {
            console.log('Sending DELETE request for:', id)
            const res = await fetch(`/api/badgeuse/checklists?id=${id}`, {
                method: 'DELETE'
            })

            if (res.ok) {
                toast.success('Rapport supprimé', { id: 'delete-toast' })
                router.refresh()
            } else {
                const errorData = await res.json()
                console.error('Delete failed:', errorData)
                toast.error(`Erreur: ${errorData.error || 'Inconnue'}`, { id: 'delete-toast' })
            }
        } catch (error: any) {
            console.error('Network error during delete:', error)
            toast.error('Erreur de connexion', { id: 'delete-toast' })
        } finally {
            setIsDeleting(false)
        }
    }

    const filteredReports = reports.filter(report =>
        report.modele.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.collaborateur.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.collaborateur.nom.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Historique des Checklists</CardTitle>
                <div className="relative w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
                    <Input
                        placeholder="Rechercher..."
                        className="pl-8 bg-white/50 dark:bg-slate-950/50"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                            <TableHead>Date</TableHead>
                            <TableHead>Checklist</TableHead>
                            <TableHead>Shift</TableHead>
                            <TableHead>Fait par</TableHead>
                            <TableHead>Commentaire</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredReports.map((report) => (
                            <TableRow key={report.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                                <TableCell>
                                    {format(new Date(report.date_execution), 'dd MMMM yyyy', { locale: fr })}
                                </TableCell>
                                <TableCell className="font-medium">{report.modele.nom}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="capitalize">
                                        {report.modele.shift}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {report.collaborateur.prenom} {report.collaborateur.nom}
                                </TableCell>
                                <TableCell className="max-w-[200px]">
                                    {editingId === report.id ? (
                                        <Input
                                            value={editComment}
                                            onChange={(e) => setEditComment(e.target.value)}
                                            className="h-8 bg-white/80 text-black"
                                        />
                                    ) : (
                                        <div className="truncate" title={report.commentaire}>
                                            {report.commentaire || <span className="text-slate-400 italic">Aucun</span>}
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {report.statut === 'complete' ? (
                                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">
                                            Complété
                                        </Badge>
                                    ) : (
                                        <Badge variant="destructive">
                                            Incomplet
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                        {editingId === report.id ? (
                                            <>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:bg-green-100" onClick={() => saveEdit(report.id)}>
                                                    <Save className="h-4 w-4" />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-500 hover:bg-slate-100" onClick={cancelEdit}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-blue-500 hover:bg-blue-100" onClick={() => startEdit(report)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="icon"
                                                    className="h-8 w-8 relative z-50 hover:bg-red-600"
                                                    onClick={(e) => {
                                                        console.log('Trash clicked ID:', report.id)
                                                        e.stopPropagation()
                                                        handleDelete(report.id, e)
                                                    }}
                                                    disabled={isDeleting}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </>
                                        )}

                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filteredReports.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                    Aucun résultat trouvé.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
