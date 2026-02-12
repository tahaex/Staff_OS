'use client'

import { useState } from 'react'
import { ChecklistModel, ChecklistItem } from '@/types/checklists'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { CheckCircle2 } from 'lucide-react'

interface ChecklistFillerProps {
    model: ChecklistModel
    collaborateurId: string
}

export function ChecklistFiller({ model, collaborateurId }: ChecklistFillerProps) {
    // Map existing responses if any
    const initialResponses = model.execution?.checklist_reponses?.reduce((acc: any, rep: any) => {
        acc[rep.item_id] = rep.valeur
        return acc
    }, {}) || {}

    const [responses, setResponses] = useState<Record<string, any>>(initialResponses)
    const [genericComment, setGenericComment] = useState(model.execution?.commentaire || '')
    const [submitting, setSubmitting] = useState(false)
    const [completed, setCompleted] = useState(model.execution?.statut === 'complete')
    const [isEditing, setIsEditing] = useState(false) // New state for edit mode

    const handleChange = (itemId: string, value: any) => {
        setResponses(prev => ({ ...prev, [itemId]: value }))
    }

    const handleSubmit = async () => {
        setSubmitting(true)
        try {
            console.log('Submitting checklist with:', {
                modele_id: model.id,
                responses: responses,
                commentaire: genericComment,
                collaborateur_id: collaborateurId
            })
            const res = await fetch('/api/badgeuse/checklists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    modele_id: model.id,
                    responses: responses,
                    commentaire: genericComment,
                    collaborateur_id: collaborateurId
                })
            })

            if (res.ok) {
                setCompleted(true)
                setIsEditing(false) // Exit edit mode
                toast.success('Checklist validée !')
            } else {
                const errorData = await res.json().catch(() => ({ error: res.statusText }))
                console.error('Submission error:', errorData, res.status)
                toast.error(`Erreur (${res.status}): ${errorData.error || 'Erreur inconnue'}`)
            }
        } catch {
            toast.error('Erreur connexion')
        } finally {
            setSubmitting(false)
        }
    }



    if (completed && !isEditing) {
        return (
            <Card className="glass-card border-none overflow-hidden transition-all duration-300 hover:shadow-lg bg-green-500/10 dark:bg-green-500/5 group min-h-[300px] flex flex-col">
                <CardHeader className="bg-gradient-to-r from-green-100/50 to-emerald-50/10 dark:from-green-900/30 dark:to-emerald-900/10 backdrop-blur-sm border-b border-green-200/50 dark:border-green-500/20">
                    <CardTitle className="text-xl font-bold text-green-800 dark:text-green-300 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        {model.nom}
                    </CardTitle>
                    <p className="text-sm text-green-700/80 dark:text-green-400/80 font-medium">Validé aujourd'hui</p>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center p-8 text-center flex-1 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center animate-pulse">
                        <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <p className="text-green-800 dark:text-green-200 font-medium max-w-[250px]">
                        Ce protocole a été validé avec succès.
                    </p>

                    <div className="flex flex-col gap-3 w-full max-w-xs">
                        <Button
                            onClick={() => setIsEditing(true)}
                            className="bg-green-600 hover:bg-green-700 text-white shadow-md w-full"
                        >
                            Modifier la validation
                        </Button>
                        <Button
                            onClick={async () => {
                                // Removed blocking confirm for smoother UX
                                // if (!confirm('Voulez-vous vraiment annuler cette validation ?')) return

                                toast.loading('Annulation en cours...', { id: 'rollback-toast' })
                                try {
                                    console.log('Attempting rollback for:', { modele_id: model.id, collaborateur_id: collaborateurId })
                                    const res = await fetch(`/api/badgeuse/checklists?modele_id=${model.id}&collaborateur_id=${collaborateurId}`, {
                                        method: 'DELETE'
                                    })

                                    if (res.ok) {
                                        setCompleted(false)
                                        setIsEditing(false)
                                        toast.success('Validation annulée', { id: 'rollback-toast' })
                                        setResponses({})
                                    } else {
                                        const err = await res.json().catch(() => ({}))
                                        console.error('Delete error:', err, res.status)
                                        toast.error(`Erreur annulation: ${err.error || res.statusText}`, { id: 'rollback-toast' })
                                    }
                                } catch (e) {
                                    console.error(e)
                                    toast.error('Erreur connexion', { id: 'rollback-toast' })
                                }
                            }}
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 w-full"
                        >
                            Annuler (Rollback)
                        </Button>
                    </div>
                </CardContent>
            </Card >
        )
    }

    return (
        <Card className="glass-card bg-white/50 dark:bg-slate-900/50 border-none overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-slate-100/50 to-white/10 dark:from-slate-800/50 dark:to-slate-900/10 backdrop-blur-md border-b border-slate-200/50 dark:border-white/5 p-6">
                <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-slate-300">
                    {model.nom}
                </CardTitle>
                <p className="text-base text-slate-500 dark:text-slate-400 font-medium">{model.description}</p>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
                {model.items?.sort((a, b) => a.ordre - b.ordre).map(item => (
                    <div key={item.id} className="p-4 rounded-xl bg-white/40 dark:bg-slate-950/40 border border-slate-200/50 dark:border-white/5 hover:bg-white/60 dark:hover:bg-slate-950/60 transition-colors group">
                        <div className="flex items-start gap-4">
                            {item.type_reponse === 'case' ? (
                                <div className="mt-1">
                                    <Checkbox
                                        id={item.id}
                                        checked={!!responses[item.id]} // Control checkbox state
                                        onCheckedChange={(checked) => handleChange(item.id, checked)}
                                        className="h-6 w-6 border-2 border-slate-300 dark:border-slate-600 data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600 transition-all rounded-md"
                                    />
                                </div>
                            ) : null}

                            <div className="flex-1 space-y-3">
                                <label htmlFor={item.id} className="font-medium text-slate-800 dark:text-slate-100 block cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                                    {item.libelle} {item.obligatoire && <span className="text-red-500">*</span>}
                                </label>

                                {item.type_reponse === 'texte' && (
                                    <Input
                                        placeholder="Votre observation..."
                                        value={responses[item.id] || ''} // Control input state
                                        onChange={(e) => handleChange(item.id, e.target.value)}
                                        className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-teal-500 rounded-lg"
                                    />
                                )}
                                {item.type_reponse === 'nombre' && (
                                    <Input
                                        type="number"
                                        placeholder="Valeur..."
                                        value={responses[item.id] || ''} // Control input state
                                        onChange={(e) => handleChange(item.id, e.target.value)}
                                        className="w-32 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-teal-500 rounded-lg"
                                    />
                                )}
                                {item.type_reponse === 'photo' && (
                                    <div className="text-sm text-slate-500 italic flex items-center gap-2 bg-slate-100/50 dark:bg-slate-800/50 p-2 rounded-lg w-fit">
                                        <span className="text-xs border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 rounded">PHOTO</span>
                                        Preuve photo requise (à venir)
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                <div className="p-4 rounded-xl bg-white/40 dark:bg-slate-950/40 border border-slate-200/50 dark:border-white/5">
                    <label className="font-medium text-slate-800 dark:text-slate-100 block mb-2">
                        Commentaire général (Optionnel)
                    </label>
                    <textarea
                        className="w-full min-h-[80px] p-3 rounded-lg bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 focus:ring-teal-500 text-sm"
                        placeholder="R.A.S, problème spécifique, etc."
                        value={genericComment}
                        onChange={(e) => setGenericComment(e.target.value)}
                    />
                </div>

                <div className="pt-4">
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-6 rounded-xl shadow-lg shadow-teal-500/20 transition-all active:scale-[0.98]"
                    >
                        {submitting ? (
                            <span className="flex items-center gap-2">
                                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                Envoi en cours...
                            </span>
                        ) : (
                            <span className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5" />
                                {isEditing ? 'Mettre à jour' : 'Valider la Checklist'}
                            </span>
                        )}
                    </Button>
                    {isEditing && (
                        <div className="mt-2 text-center">
                            <Button
                                variant="link"
                                onClick={() => setIsEditing(false)}
                                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                                Annuler
                            </Button>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
