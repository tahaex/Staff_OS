'use client'

import { ChecklistModel } from '@/types/checklists'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Edit, ListChecks } from 'lucide-react'
import Link from 'next/link'

interface ChecklistListProps {
    models: ChecklistModel[]
}

export function ChecklistList({ models }: ChecklistListProps) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Nom</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Frequence</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Items</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300 text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {models.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={5} className="text-center py-8 text-slate-500 dark:text-slate-400">
                            Aucune checklist definie. Creez-en une !
                        </TableCell>
                    </TableRow>
                ) : (
                    models.map((model) => (
                        <TableRow key={model.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="font-medium text-slate-900 dark:text-white py-4 px-6">
                                <div className="flex items-center gap-2">
                                    <ListChecks className="w-4 h-4 text-slate-400" />
                                    {model.nom}
                                </div>
                                {model.description && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{model.description}</div>}
                            </TableCell>
                            <TableCell className="capitalize text-slate-600 dark:text-slate-300 py-4 px-6 gap-2">
                                {model.frequence}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300 py-4 px-6">
                                {model.items?.length || 0} taches
                            </TableCell>
                            <TableCell className="py-4 px-6">
                                <Badge variant={model.actif ? 'default' : 'secondary'}>
                                    {model.actif ? 'Actif' : 'Inactif'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right py-4 px-6">
                                <Link href={`/admin/checklists/${model.id}`}>
                                    <Button variant="ghost" size="sm" className="hover:bg-slate-100/50 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300">
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
