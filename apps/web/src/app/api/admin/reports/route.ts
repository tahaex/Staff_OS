import { NextResponse } from 'next/server'
import { createDirectus, rest, readItems, staticToken } from '@directus/sdk'

const directus = createDirectus(process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055')
    .with(staticToken(process.env.DIRECTUS_TOKEN || ''))
    .with(rest())

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const results = await Promise.allSettled([
            directus.request(readItems('collaborateurs', { fields: ['id', 'role', 'statut'], limit: -1 })),
            directus.request(readItems('inventory_items', { fields: ['id', 'categorie', 'quantite_actuelle', 'seuil_alerte'], limit: -1 })),
            directus.request(readItems('rh_absences', { fields: ['statut', 'type_absence'], limit: -1 })),
            directus.request(readItems('rh_pointages', { fields: ['date_travail', 'heures_travaillees'], limit: 100 })),
        ])

        const [employeesRes, stocksRes, absencesRes, pointagesRes] = results

        // Helper to get value or empty array
        const getVal = (res: PromiseSettledResult<any>) => res.status === 'fulfilled' ? res.value : []

        const employees = getVal(employeesRes)
        const stocks = getVal(stocksRes)
        const absences = getVal(absencesRes)
        const pointages = getVal(pointagesRes)

        // 1. Employee Stats
        const employeesActive = employees.filter((e: any) => e.statut === 'actif').length
        const totalEmployees = employees.length

        // 2. Stock Stats
        const lowStockCount = stocks.filter((s: any) => s.quantite_actuelle <= (s.seuil_alerte || 0)).length
        const stocksByCategory = stocks.reduce((acc: any, curr: any) => {
            acc[curr.categorie || 'Autre'] = (acc[curr.categorie || 'Autre'] || 0) + 1
            return acc
        }, {})
        const stockChartData = Object.entries(stocksByCategory).map(([name, value]) => ({ name, value }))

        // 3. Absence Stats
        const pendingAbsences = absences.filter((a: any) => a.statut === 'en_attente').length
        const absencesByType = absences.reduce((acc: any, curr: any) => {
            const type = curr.type_absence || 'Autre'
            acc[type] = (acc[type] || 0) + 1
            return acc
        }, {})
        const absenceChartData = Object.entries(absencesByType).map(([name, value]) => ({ name, value }))

        // 4. Labor Stats
        const hoursByDate = pointages.reduce((acc: any, curr: any) => {
            const date = curr.date_travail
            acc[date] = (acc[date] || 0) + Number(curr.heures_travaillees || 0)
            return acc
        }, {})
        const laborChartData = Object.entries(hoursByDate)
            .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
            .slice(-7)
            .map(([date, hours]) => ({ date, hours }))

        return NextResponse.json({
            stats: {
                employees: { total: totalEmployees, active: employeesActive },
                stocks: { low: lowStockCount, chart: stockChartData },
                absences: { pending: pendingAbsences, chart: absenceChartData },
                labor: { chart: laborChartData }
            }
        })
    } catch (error) {
        console.error('Stats Error:', error)
        // Return partial/empty structure instead of 500
        return NextResponse.json({
            stats: {
                employees: { total: 0, active: 0 },
                stocks: { low: 0, chart: [] },
                absences: { pending: 0, chart: [] },
                labor: { chart: [] }
            }
        })
    }
}
