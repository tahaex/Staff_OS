'use client'

import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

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

interface ExportCSVButtonProps {
    pointages: Pointage[]
}

export function ExportCSVButton({ pointages }: ExportCSVButtonProps) {
    const handleExport = () => {
        if (pointages.length === 0) {
            toast.error('Aucune donnee a exporter')
            return
        }

        // Create CSV content
        const headers = ['Date', 'Employe', 'Shift', 'Arrivee', 'Depart', 'Heures', 'Statut']

        const rows = pointages.map(p => {
            const hours = p.heure_depart
                ? calculateHours(p.heure_arrivee, p.heure_depart)
                : '0'

            return [
                formatDate(p.date_travail),
                `${p.collaborateur_id?.prenom || ''} ${p.collaborateur_id?.nom || ''}`.trim(),
                p.shift || '-',
                formatTime(p.heure_arrivee),
                formatTime(p.heure_depart),
                hours,
                p.statut
            ]
        })

        const csvContent = [
            headers.join(';'),
            ...rows.map(row => row.join(';'))
        ].join('\n')

        // Add BOM for Excel UTF-8 support
        const BOM = '\uFEFF'
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

        // Create download link
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `pointages_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        toast.success(`${pointages.length} pointages exportes`)
    }

    return (
        <Button
            variant="outline"
            className="glass border-none hover:bg-white/20 dark:hover:bg-white/10"
            onClick={handleExport}
        >
            <Download className="w-4 h-4 mr-2" />
            Exporter CSV
        </Button>
    )
}

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

function formatTime(timeStr: string | null) {
    if (!timeStr) return '-'
    return timeStr.substring(0, 5)
}

function calculateHours(arrivee: string, depart: string) {
    const [ah, am] = arrivee.split(':').map(Number)
    const [dh, dm] = depart.split(':').map(Number)
    const hours = (dh * 60 + dm - ah * 60 - am) / 60
    return hours.toFixed(1)
}
