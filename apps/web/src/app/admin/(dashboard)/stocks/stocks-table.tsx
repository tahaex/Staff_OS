'use client'

import { InventoryItem } from '@/types/inventory'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface StocksTableProps {
    items: InventoryItem[]
}

export function StocksTable({ items }: StocksTableProps) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Nom</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Categorie</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Quantite</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={4} className="text-center py-8 text-slate-500 dark:text-slate-400">
                            Aucun stock trouve
                        </TableCell>
                    </TableRow>
                ) : (
                    items.map((item) => (
                        <TableRow key={item.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="font-medium text-slate-900 dark:text-white">{item.nom}</TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">{item.categorie || '-'}</TableCell>
                            <TableCell>
                                <span className={item.quantite_actuelle <= (item.seuil_alerte || 0) ? "text-red-500 font-bold" : "text-slate-600 dark:text-slate-300"}>
                                    {item.quantite_actuelle} {item.unite}
                                </span>
                            </TableCell>
                            <TableCell>
                                <Badge variant={item.actif ? 'default' : 'secondary'}>
                                    {item.actif ? 'Actif' : 'Inactif'}
                                </Badge>
                                {item.quantite_actuelle <= (item.seuil_alerte || 0) && (
                                    <Badge variant="destructive" className="ml-2">Bas</Badge>
                                )}
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
