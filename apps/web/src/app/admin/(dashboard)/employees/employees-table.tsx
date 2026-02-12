'use client'

import { Badge } from '@/components/ui/badge'
import { EmployeeDialog } from './employee-dialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

interface Employee {
    id: string
    prenom: string
    nom: string
    email: string
    telephone: string
    role: string
    statut: string
}

interface EmployeesTableProps {
    employees: Employee[]
}

export function EmployeesTable({ employees }: EmployeesTableProps) {
    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'manager':
                return <Badge className="bg-purple-500/20 text-purple-400 border-purple-500">Manager</Badge>
            case 'responsable':
                return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500">Responsable</Badge>
            default:
                return <Badge variant="outline" className="border-slate-500 text-slate-400">Equipier</Badge>
        }
    }

    return (
        <Table>
            <TableHeader>
                <TableRow className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5">
                    <TableHead className="text-slate-900 dark:text-white">Nom</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Email</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Telephone</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Role</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300">Statut</TableHead>
                    <TableHead className="text-slate-700 dark:text-slate-300 text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {employees.length === 0 ? (
                    <TableRow className="border-slate-200 dark:border-white/10">
                        <TableCell colSpan={6} className="text-center text-slate-500 dark:text-slate-400 py-8">
                            Aucun employe
                        </TableCell>
                    </TableRow>
                ) : (
                    employees.map((employee) => (
                        <TableRow key={employee.id} className="border-slate-200 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors">
                            <TableCell className="text-slate-900 dark:text-white font-medium">
                                {employee.prenom} {employee.nom}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {employee.email || '-'}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300">
                                {employee.telephone || '-'}
                            </TableCell>
                            <TableCell>
                                {getRoleBadge(employee.role)}
                            </TableCell>
                            <TableCell>
                                {employee.statut === 'actif' ? (
                                    <Badge className="bg-green-500/20 text-green-500 border-green-500">Actif</Badge>
                                ) : (
                                    <Badge variant="outline" className="border-slate-400 text-slate-500 dark:border-slate-500 dark:text-slate-400">Inactif</Badge>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <EmployeeDialog employee={employee} mode="edit" />
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}
