'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shift } from './types'

interface ShiftCardProps {
    shift: Shift
    onClick: (shift: Shift) => void
}

export function ShiftCard({ shift, onClick }: ShiftCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: shift.id,
        data: {
            type: 'Shift',
            shift
        }
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    const employeeName = typeof shift.collaborateur_id === 'string'
        ? 'Unknown'
        : `${shift.collaborateur_id.prenom} ${shift.collaborateur_id.nom}`

    const role = typeof shift.collaborateur_id === 'object' ? shift.collaborateur_id.role : ''

    // Determine color based on time (just for visuals)
    // or status if available
    const isComplete = !!shift.heure_depart

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="mb-2 touch-none">
            <Card
                className={`cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-blue-500 transition-all ${isComplete ? 'bg-green-50 dark:bg-green-900/20' : 'bg-white dark:bg-slate-800'}`}
                onClick={(e) => {
                    // Prevent click when dragging
                    if (!isDragging) onClick(shift)
                }}
            >
                <CardContent className="p-3">
                    <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-sm truncate">{employeeName}</span>
                    </div>
                    <div className="flex gap-1 flex-wrap">
                        <Badge variant="secondary" className="text-xs px-1 h-5">
                            {shift.heure_arrivee.slice(0, 5)} - {shift.heure_depart ? shift.heure_depart.slice(0, 5) : '...'}
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
