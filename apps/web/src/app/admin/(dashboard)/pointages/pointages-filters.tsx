'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { DateRangeFilter } from '../components/date-range-filter'
import { ExportCSVButton } from './export-csv-button'

interface Pointage {
    id: string
    date_travail: string
    heure_arrivee: string
    heure_depart: string | null
    shift: string
    statut: string
    collaborateur_id: {
        id: string
        prenom: string
        nom: string
    }
}

interface PointagesFiltersProps {
    currentRange: string
    pointages: Pointage[]
}

export function PointagesFilters({ currentRange, pointages }: PointagesFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const handleRangeChange = (range: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('range', range)
        router.push(`/admin/pointages?${params.toString()}`)
    }

    return (
        <div className="flex gap-2">
            <DateRangeFilter
                currentRange={currentRange}
                onRangeChange={handleRangeChange}
            />
            <ExportCSVButton pointages={pointages} />
        </div>
    )
}
