'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogIn, LogOut, Coffee, Play, Sun, Moon } from 'lucide-react'
import { toast } from 'sonner'

interface ClockActionsProps {
    collaborateurId: string
    restaurantId: string
    currentStatus: 'absent' | 'working' | 'on_break' | 'finished'
    pointageId?: string
    currentShift?: string
    hasActivePause?: boolean
    usedShifts?: string[]
}

export function ClockActions({
    collaborateurId,
    restaurantId,
    currentStatus,
    pointageId,
    currentShift,
    hasActivePause = false,
    usedShifts = []
}: ClockActionsProps) {
    const [loading, setLoading] = useState<string | null>(null)
    const [selectedShift, setSelectedShift] = useState<'matin' | 'soir'>('matin')
    const router = useRouter()

    // Auto-select first available shift
    useEffect(() => {
        const hour = new Date().getHours()
        const preferredShift = hour < 14 ? 'matin' : 'soir'

        // If preferred shift is used, try the other one
        if (usedShifts.includes(preferredShift)) {
            const otherShift = preferredShift === 'matin' ? 'soir' : 'matin'
            if (!usedShifts.includes(otherShift)) {
                setSelectedShift(otherShift)
            } else {
                // Both shifts used - keep empty to disable clock in
                setSelectedShift(preferredShift)
            }
        } else {
            setSelectedShift(preferredShift)
        }
    }, [usedShifts])

    const handleAction = async (action: string) => {
        setLoading(action)
        try {
            const response = await fetch('/api/badgeuse/pointage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action,
                    collaborateur_id: collaborateurId,
                    restaurant_id: restaurantId,
                    pointage_id: pointageId,
                    shift: selectedShift
                }),
            })

            const data = await response.json()

            if (response.ok) {
                toast.success(data.message || 'Action enregistree')
                router.refresh()
            } else {
                toast.error(data.error || 'Erreur')
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setLoading(null)
        }
    }

    // DEV MODE: bypass shift limits for testing
    const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

    // Check if both shifts are used (unless in dev mode)
    const allShiftsUsed = !isDevMode && usedShifts.includes('matin') && usedShifts.includes('soir')
    const matinUsed = !isDevMode && usedShifts.includes('matin')
    const soirUsed = !isDevMode && usedShifts.includes('soir')

    // Determine if clock_in is allowed
    const canClockIn = (currentStatus === 'absent' || currentStatus === 'finished') && !allShiftsUsed
    const canClockOut = currentStatus === 'working' && !hasActivePause
    const canStartBreak = currentStatus === 'working' && !hasActivePause
    const canEndBreak = hasActivePause

    return (
        <Card className="glass-panel border-none">
            <CardContent className="p-6 space-y-6">

                {/* Shift Selector - only show when not working */}
                {(currentStatus === 'absent' || currentStatus === 'finished') && (
                    <div className="flex gap-4 justify-center mb-6">
                        <Button
                            variant="ghost"
                            className={`h-12 px-6 rounded-full border transition-all duration-300 ${selectedShift === 'matin'
                                ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300 shadow-lg shadow-amber-500/10'
                                : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10 dark:text-slate-400'
                                }`}
                            onClick={() => setSelectedShift('matin')}
                            disabled={matinUsed}
                        >
                            <Sun className="w-5 h-5 mr-2" />
                            Service Matin {matinUsed && '✓'}
                        </Button>
                        <Button
                            variant="ghost"
                            className={`h-12 px-6 rounded-full border transition-all duration-300 ${selectedShift === 'soir'
                                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-700 dark:text-indigo-300 shadow-lg shadow-indigo-500/10'
                                : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10 dark:text-slate-400'
                                }`}
                            onClick={() => setSelectedShift('soir')}
                            disabled={soirUsed}
                        >
                            <Moon className="w-5 h-5 mr-2" />
                            Service Soir {soirUsed && '✓'}
                        </Button>
                    </div>
                )}

                {/* Show current shift if working */}
                {(currentStatus === 'working' || hasActivePause) && currentShift && (
                    <div className="text-center mb-4">
                        <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-slate-600 dark:text-slate-300 backdrop-blur-md">
                            Shift en cours: <span className="font-bold ml-2 capitalize bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">{currentShift}</span>
                        </span>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-6">

                    {/* Clock In - Premium Green Glass */}
                    <Button
                        className="h-32 text-xl flex flex-col gap-2 rounded-3xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-lg hover:shadow-emerald-500/10 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
                        onClick={() => handleAction('clock_in')}
                        disabled={!canClockIn || loading !== null}
                    >
                        {loading === 'clock_in' ? (
                            <span className="animate-pulse">Connexion...</span>
                        ) : (
                            <>
                                <div className="p-3 rounded-full bg-emerald-500/20">
                                    <LogIn className="w-8 h-8" />
                                </div>
                                <span className="font-semibold">Pointer Arrivée</span>
                            </>
                        )}
                    </Button>

                    {/* Clock Out - Premium Red Glass */}
                    <Button
                        className="h-32 text-xl flex flex-col gap-2 rounded-3xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-700 dark:text-rose-300 shadow-lg hover:shadow-rose-500/10 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
                        onClick={() => handleAction('clock_out')}
                        disabled={!canClockOut || loading !== null}
                    >
                        {loading === 'clock_out' ? (
                            <span className="animate-pulse">Déconnexion...</span>
                        ) : (
                            <>
                                <div className="p-3 rounded-full bg-rose-500/20">
                                    <LogOut className="w-8 h-8" />
                                </div>
                                <span className="font-semibold">Pointer Départ</span>
                            </>
                        )}
                    </Button>

                    {/* Start Break - Premium Orange Glass */}
                    <Button
                        className="h-24 text-lg flex flex-row gap-3 rounded-3xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 text-orange-700 dark:text-orange-300 shadow-lg hover:shadow-orange-500/10 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
                        onClick={() => handleAction('start_break')}
                        disabled={!canStartBreak || loading !== null}
                    >
                        {loading === 'start_break' ? (
                            <span className="animate-pulse">...</span>
                        ) : (
                            <>
                                <div className="p-2 rounded-full bg-orange-500/20">
                                    <Coffee className="w-6 h-6" />
                                </div>
                                <span className="font-medium">Début Pause</span>
                            </>
                        )}
                    </Button>

                    {/* End Break - Premium Blue Glass */}
                    <Button
                        className="h-24 text-lg flex flex-row gap-3 rounded-3xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-700 dark:text-blue-300 shadow-lg hover:shadow-blue-500/10 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
                        onClick={() => handleAction('end_break')}
                        disabled={!canEndBreak || loading !== null}
                    >
                        {loading === 'end_break' ? (
                            <span className="animate-pulse">...</span>
                        ) : (
                            <>
                                <div className="p-2 rounded-full bg-blue-500/20">
                                    <Play className="w-6 h-6" />
                                </div>
                                <span className="font-medium">Fin Pause</span>
                            </>
                        )}
                    </Button>

                </div>
            </CardContent>
        </Card>
    )
}
