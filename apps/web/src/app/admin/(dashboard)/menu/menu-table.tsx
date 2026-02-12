'use client'

import { MenuItem } from '@/types/menu'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface MenuTableProps {
    items: MenuItem[]
}

export function MenuTable({ items }: MenuTableProps) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Nom</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Categorie</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Prix</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={4} className="text-center py-8 text-slate-500 dark:text-slate-400">
                            Aucun plat trouve
                        </TableCell>
                    </TableRow>
                ) : (
                    items.map((item) => (
                        <TableRow key={item.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="font-medium text-slate-900 dark:text-white">{item.nom}</TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {typeof item.categorie_id === 'object' && item.categorie_id
                                    ? item.categorie_id.nom
                                    : '-'}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">{item.prix} €</TableCell>
                            <TableCell>
                                <Badge variant={item.disponible ? 'default' : 'secondary'} className={item.disponible ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 border-emerald-200/50 dark:border-emerald-500/20" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"}>
                                    {item.disponible ? 'Disponible' : 'Indisponible'}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
