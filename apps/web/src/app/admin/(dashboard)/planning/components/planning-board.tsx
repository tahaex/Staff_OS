'use client'

import { useState, useEffect } from 'react'
import { DndContext, DragOverlay, pointerWithin, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { Shift, DayShifts } from './types'
import { DayColumn } from './day-column'
import { ShiftCard } from './shift-card'
import { ShiftDialog } from './shift-dialog'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { startOfWeek, endOfWeek, addDays, format, addWeeks, subWeeks } from 'date-fns'
import { fr } from 'date-fns/locale'
import { toast } from 'sonner'
import { createPortal } from 'react-dom'

export function PlanningBoard() {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [shifts, setShifts] = useState<Shift[]>([])
    const [loading, setLoading] = useState(true)
    const [activeId, setActiveId] = useState<string | null>(null)
    const [mounted, setMounted] = useState(false)

    // Dialog State
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selectedDate, setSelectedDate] = useState<string>('')
    const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined)

    // Calculate Week Days
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }) // Monday
    const weekDays = Array.from({ length: 7 }).map((_, i) => {
        const d = addDays(weekStart, i)
        return format(d, 'yyyy-MM-dd')
    })

    // Fetch Data
    const fetchShifts = async () => {
        setLoading(true)
        const start = format(weekStart, 'yyyy-MM-dd')
        const end = format(endOfWeek(currentDate, { weekStartsOn: 1 }), 'yyyy-MM-dd')

        try {
            const res = await fetch(`/api/admin/planning?start=${start}&end=${end}`)
            const data = await res.json()
            if (Array.isArray(data)) {
                setShifts(data)
            }
        } catch (error) {
            console.error(error)
            toast.error('Erreur chargement planning')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        setMounted(true)
        fetchShifts()
    }, [currentDate])

    // DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    )

    // Actions
    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string)
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        setActiveId(null)

        if (!over) return

        const activeShift = shifts.find(s => s.id === active.id)
        const overDate = over.id as string

        if (!activeShift) return

        // If dropped on the same day, just reorder (visual only for now as pure time ordering is implicit)
        if (activeShift.date_travail === overDate) {
            return
        }

        // Optimistic Update
        const oldDate = activeShift.date_travail
        const updatedShift = { ...activeShift, date_travail: overDate }

        setShifts(prev => prev.map(s => s.id === activeShift.id ? updatedShift : s))

        try {
            await fetch('/api/admin/planning', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: activeShift.id, date_travail: overDate })
            })
            toast.success('Shift déplacé')
        } catch {
            // Revert
            setShifts(prev => prev.map(s => s.id === activeShift.id ? { ...s, date_travail: oldDate } : s))
            toast.error('Erreur déplacement')
        }
    }

    const handleSaveShift = async (shiftData: Partial<Shift>) => {
        const isEdit = !!shiftData.id
        const url = '/api/admin/planning'
        const method = isEdit ? 'PATCH' : 'POST'

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(shiftData)
        })

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}))
            console.error('Save error details:', errorData)
            throw new Error(errorData.error || 'Erreur inconnue')
        }

        // Refresh
        fetchShifts()
        toast.success(isEdit ? 'Shift modifié' : 'Shift créé')
    }

    const handleDeleteShift = async (id: string) => {
        await fetch(`/api/admin/planning?id=${id}`, { method: 'DELETE' })
        setShifts(prev => prev.filter(s => s.id !== id))
        toast.success('Shift supprimé')
    }

    const openAddModal = (date: string) => {
        setSelectedDate(date)
        setEditingShift(undefined)
        setIsDialogOpen(true)
    }

    const openEditModal = (shift: Shift) => {
        setEditingShift(shift)
        setIsDialogOpen(true)
    }

    const activeShift = activeId ? shifts.find(s => s.id === activeId) : null

    return (
        <div className="space-y-4">
            {/* Controls */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => subWeeks(d, 1))}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold text-lg text-slate-800 dark:text-slate-200 min-w-[200px] text-center">
                        {format(weekStart, 'MMMM yyyy', { locale: fr })}
                        <span className="text-sm font-normal text-slate-500 block">
                            Semaine du {format(weekStart, 'd')}
                        </span>
                    </span>
                    <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => addWeeks(d, 1))}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
                <Button onClick={() => openAddModal(format(new Date(), 'yyyy-MM-dd'))}>
                    Nouveau Shift
                </Button>
            </div>

            {/* Board */}
            <DndContext
                sensors={sensors}
                collisionDetection={pointerWithin}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="grid grid-cols-1 md:grid-cols-7 gap-4 min-h-[600px] overflow-x-auto pb-4">
                    {weekDays.map(date => (
                        <DayColumn
                            key={date}
                            date={date}
                            shifts={shifts.filter(s => s.date_travail === date)} // Use date_travail string comparison
                            onAddShift={openAddModal}
                            onEditShift={openEditModal}
                        />
                    ))}
                </div>

                {mounted && createPortal(
                    <DragOverlay>
                        {activeShift ? <ShiftCard shift={activeShift} onClick={() => { }} /> : null}
                    </DragOverlay>,
                    document.body
                )}
            </DndContext>

            <ShiftDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                initialDate={selectedDate}
                shift={editingShift}
                onSave={handleSaveShift}
                onDelete={handleDeleteShift}
            />
        </div>
    )
}
