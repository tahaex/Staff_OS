'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChecklistItem, ChecklistModel } from '@/types/checklists'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ChecklistItemsManagerProps {
    model: ChecklistModel
}

export function ChecklistItemsManager({ model }: ChecklistItemsManagerProps) {
    const [newItem, setNewItem] = useState('')
    const [newType, setNewType] = useState('case')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function addItem() {
        if (!newItem) return
        setLoading(true)

        try {
            const res = await fetch(`/api/admin/checklists/${model.id}/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    modele_id: model.id,
                    libelle: newItem,
                    type_reponse: newType,
                    obligatoire: true,
                    ordre: (model.items?.length || 0) + 1
                })
            })

            if (res.ok) {
                setNewItem('')
                router.refresh()
                toast.success('Tache ajoutee')
            } else {
                toast.error('Erreur ajout')
            }
        } catch {
            toast.error('Erreur connexion')
        } finally {
            setLoading(false)
        }
    }

    async function deleteItem(itemId: string) {
        if (!confirm('Supprimer cette tache ?')) return

        try {
            const res = await fetch(`/api/admin/checklists/${model.id}/items?itemId=${itemId}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                router.refresh()
                toast.success('Tache supprimee')
            }
        } catch {
            toast.error('Erreur suppression')
        }
    }

    return (
        <Card className="glass-card border-none">
            <CardHeader>
                <CardTitle>Taches de la Checklist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <Input
                        placeholder="Nouvelle tache (ex: Nettoyer le sol)"
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10"
                    />
                    <Select value={newType} onValueChange={setNewType}>
                        <SelectTrigger className="w-[180px] bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-card border-none">
                            <SelectItem value="case">Case a cocher</SelectItem>
                            <SelectItem value="texte">Texte libre</SelectItem>
                            <SelectItem value="photo">Photo requise</SelectItem>
                            <SelectItem value="nombre">Valeur numerique</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button onClick={addItem} disabled={loading || !newItem} className="bg-blue-600 text-white">
                        <Plus className="w-4 h-4" />
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                            <TableHead className="w-[50px] text-slate-700 dark:text-slate-300">Ordre</TableHead>
                            <TableHead className="text-slate-700 dark:text-slate-300">Libelle</TableHead>
                            <TableHead className="text-slate-700 dark:text-slate-300">Type</TableHead>
                            <TableHead className="text-right text-slate-700 dark:text-slate-300">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {model.items?.sort((a, b) => a.ordre - b.ordre).map((item) => (
                            <TableRow key={item.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                                <TableCell>{item.ordre}</TableCell>
                                <TableCell>{item.libelle}</TableCell>
                                <TableCell className="capitalize">{item.type_reponse}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" onClick={() => deleteItem(item.id)} className="text-red-500 hover:text-red-700">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!model.items || model.items.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-gray-500 py-4">
                                    Aucune tache definie.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
