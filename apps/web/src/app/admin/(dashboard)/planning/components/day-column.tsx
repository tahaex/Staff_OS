'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ShiftCard } from './shift-card'
import { Shift } from './types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DayColumnProps {
    date: string
    shifts: Shift[]
    onAddShift: (date: string) => void
    onEditShift: (shift: Shift) => void
}

export function DayColumn({ date, shifts, onAddShift, onEditShift }: DayColumnProps) {
    const { setNodeRef } = useDroppable({
        id: date,
        data: {
            type: 'Day',
            date
        }
    })

    const formattedDate = new Date(date)
    const dayName = format(formattedDate, 'EEEE', { locale: fr })
    const dayNumber = format(formattedDate, 'd MMM', { locale: fr })
    const isToday = format(new Date(), 'yyyy-MM-dd') === date

    return (
        <div className="flex-1 min-w-[200px] flex flex-col h-full glass-card border-none overflow-hidden">
            {/* Header */}
            <div className={`p-3 border-b border-slate-200/50 dark:border-white/10 ${isToday ? 'bg-blue-500/10' : 'bg-transparent'}`}>
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className={`font-bold capitalize ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-200'}`}>{dayName}</h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400 opacity-80">{dayNumber}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-white/20" onClick={() => onAddShift(date)}>
                        <Plus className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                    </Button>
                </div>
            </div>

            {/* Droppable Area */}
            <div ref={setNodeRef} className="flex-1 p-2 space-y-2 min-h-[500px] bg-white/30 dark:bg-black/20">
                <SortableContext items={shifts.map(s => s.id)} strategy={verticalListSortingStrategy}>
                    {shifts.map(shift => (
                        <ShiftCard key={shift.id} shift={shift} onClick={onEditShift} />
                    ))}
                </SortableContext>
                {shifts.length === 0 && (
                    <div className="h-full flex items-center justify-center">
                        <span className="text-slate-400 dark:text-white/20 text-sm font-medium">Aucun shift</span>
                    </div>
                )}
            </div>
        </div>
    )
}
