import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EmployeesTable } from './employees-table'
import { EmployeeDialog } from './employee-dialog'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

interface Collaborateur {
    id: string
    prenom: string
    nom: string
    email: string
    role: string
    statut: string
    telephone: string
}

async function getEmployees() {
    try {
        const employees = await directus.request(
            readItems('collaborateurs', {
                fields: ['id', 'prenom', 'nom', 'email', 'role', 'statut', 'telephone'],
                sort: ['nom', 'prenom'],
                limit: 100
            })
        )
        console.log(`Debug: Fetched ${employees.length} employees`)
        return employees as Collaborateur[]
    } catch (error) {
        console.error('Error fetching employees:', JSON.stringify(error, null, 2))
        return []
    }
}

export default async function EmployeesPage() {
    const employees = await getEmployees()
    const activeCount = employees.filter(e => e.statut === 'actif').length

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Employes</h1>
                    <p className="text-gray-500 dark:text-slate-400">Liste des collaborateurs</p>
                </div>
                <div className="flex gap-2 items-center">
                    <EmployeeDialog mode="add" />
                    <Badge variant="outline" className="border-green-500 text-green-500">
                        {activeCount} actifs
                    </Badge>
                </div>
            </div>

            <Card className="glass-card border-none">
                <CardContent className="p-0">
                    <EmployeesTable employees={employees} />
                </CardContent>
            </Card>
        </div>
    )
}
