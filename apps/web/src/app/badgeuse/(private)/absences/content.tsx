'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ChevronLeft, Plus, FileText } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'

const typesAbsence = [
    { value: 'conges', label: 'Conge paye' },
    { value: 'maladie', label: 'Maladie' },
    { value: 'personnel', label: 'Raison personnelle' },
    { value: 'formation', label: 'Formation' },
    { value: 'autre', label: 'Autre' },
]

interface AbsencesContentProps {
    collaborateurId: string
}

export function AbsencesContent({ collaborateurId }: AbsencesContentProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [loadingData, setLoadingData] = useState(true)
    const [absences, setAbsences] = useState<any[]>([])

    const fetchAbsences = async () => {
        try {
            const res = await fetch(`/api/badgeuse/absence?collaborateur_id=${collaborateurId}`)
            const data = await res.json()
            if (Array.isArray(data)) setAbsences(data)
        } catch (e) {
            console.error(e)
        } finally {
            setLoadingData(false)
        }
    }

    // Load on mount
    useEffect(() => {
        fetchAbsences()
    }, [])

    const [formData, setFormData] = useState({
        type_absence: 'conges',
        date_debut: '',
        date_fin: '',
        motif: ''
    })

    const handleSubmit = async () => {
        if (!formData.date_debut || !formData.date_fin) {
            toast.error('Veuillez remplir les dates')
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/badgeuse/absence', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    collaborateur_id: collaborateurId,
                    ...formData
                }),
            })

            const data = await response.json()

            if (response.ok) {
                toast.success('Demande envoyee')
                setOpen(false)
                setFormData({ type_absence: 'conges', date_debut: '', date_fin: '', motif: '' })
                fetchAbsences() // Refresh list
            } else {
                toast.error(data.error || 'Erreur')
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-2xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={`/badgeuse/dashboard?id=${collaborateurId}`}>
                            <Button variant="outline" size="icon" className="glass-card w-10 h-10 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                                <ChevronLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Absences</h1>
                            <p className="text-slate-500 dark:text-slate-400">Demander un congé</p>
                        </div>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20">
                                <Plus className="w-4 h-4 mr-2" />
                                Nouvelle demande
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="glass-panel border-white/40 dark:border-white/10 text-slate-900 dark:text-white sm:max-w-md backdrop-blur-2xl">
                            <DialogHeader>
                                <DialogTitle>Demande d&apos;absence</DialogTitle>
                                <DialogDescription className="text-slate-500 dark:text-slate-400">
                                    Remplissez les informations ci-dessous
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 pt-4">
                                <div>
                                    <Label className="text-slate-700 dark:text-slate-300">Type</Label>
                                    <select
                                        className="w-full mt-1 p-2 bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none backdrop-blur-sm"
                                        value={formData.type_absence}
                                        onChange={(e) => setFormData(prev => ({ ...prev, type_absence: e.target.value }))}
                                    >
                                        {typesAbsence.map(type => (
                                            <option key={type.value} value={type.value} className="bg-white dark:bg-slate-800">{type.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-slate-700 dark:text-slate-300">Date début</Label>
                                        <Input
                                            type="date"
                                            className="bg-white/50 dark:bg-slate-800/50 border-white/40 dark:border-white/10 text-slate-900 dark:text-white focus-visible:ring-blue-500 rounded-xl backdrop-blur-sm"
                                            value={formData.date_debut}
                                            onChange={(e) => setFormData(prev => ({ ...prev, date_debut: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-slate-700 dark:text-slate-300">Date fin</Label>
                                        <Input
                                            type="date"
                                            className="bg-white/50 dark:bg-slate-800/50 border-white/40 dark:border-white/10 text-slate-900 dark:text-white focus-visible:ring-blue-500 rounded-xl backdrop-blur-sm"
                                            value={formData.date_fin}
                                            onChange={(e) => setFormData(prev => ({ ...prev, date_fin: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-slate-700 dark:text-slate-300">Motif (optionnel)</Label>
                                    <Input
                                        placeholder="Raison de l'absence..."
                                        className="bg-white/50 dark:bg-slate-800/50 border-white/40 dark:border-white/10 text-slate-900 dark:text-white focus-visible:ring-blue-500 rounded-xl backdrop-blur-sm"
                                        value={formData.motif}
                                        onChange={(e) => setFormData(prev => ({ ...prev, motif: e.target.value }))}
                                    />
                                </div>

                                <Button
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20"
                                    onClick={handleSubmit}
                                    disabled={loading}
                                >
                                    {loading ? 'Envoi...' : 'Envoyer la demande'}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Absences List */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Mes demandes</h2>
                    {loadingData ? (
                        <p className="text-slate-500 dark:text-slate-400">Chargement...</p>
                    ) : absences.length === 0 ? (
                        <Card className="glass-card border-none">
                            <CardContent className="p-6 text-center text-slate-500 dark:text-slate-400">
                                <FileText className="w-12 h-12 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
                                <p>Aucune demande d&apos;absence.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        absences.map((absence: any) => (
                            <Card key={absence.id} className="glass-card border-none">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-slate-900 dark:text-white font-medium capitalize">{typesAbsence.find(t => t.value === absence.type_absence)?.label || absence.type_absence}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Du {new Date(absence.date_debut).toLocaleDateString('fr-FR')} au {new Date(absence.date_fin).toLocaleDateString('fr-FR')}
                                        </p>
                                        {absence.motif && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 italic">&quot;{absence.motif}&quot;</p>}
                                    </div>
                                    <Badge variant="outline" className={
                                        absence.statut === 'validee' ? 'border-green-500 text-green-600 dark:text-green-500' :
                                            absence.statut === 'refusee' ? 'border-red-500 text-red-600 dark:text-red-500' :
                                                'border-orange-500 text-orange-600 dark:text-orange-500'
                                    }>
                                        {absence.statut === 'validee' ? 'Validée' :
                                            absence.statut === 'refusee' ? 'Refusée' : 'En attente'}
                                    </Badge>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

            </div>
        </div>
    )
}
