'use client'

import { useTheme } from 'next-themes'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Check, Moon, Sun, Monitor } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export function AppearanceTab() {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return <Skeleton className="h-[200px] w-full rounded-3xl" />

    return (
        <Card className="glass-card border-none">
            <CardHeader>
                <CardTitle>Apparence</CardTitle>
                <CardDescription>
                    Personnalisez l'apparence de l'application.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <Label className="text-base">Thème</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        {/* Light Mode */}
                        <div
                            className={`cursor-pointer rounded-xl border-2 p-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-all ${theme === 'light' ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-transparent bg-white/40 dark:bg-white/5'}`}
                            onClick={() => setTheme('light')}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="p-2 rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30">
                                    <Sun className="w-5 h-5" />
                                </div>
                                {theme === 'light' && <Check className="w-5 h-5 text-blue-500" />}
                            </div>
                            <p className="font-semibold text-sm">Clair</p>
                            <p className="text-xs text-slate-500">Idéal pour les environnements lumineux.</p>
                        </div>

                        {/* Dark Mode */}
                        <div
                            className={`cursor-pointer rounded-xl border-2 p-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-all ${theme === 'dark' ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-transparent bg-white/40 dark:bg-white/5'}`}
                            onClick={() => setTheme('dark')}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="p-2 rounded-full bg-slate-800 text-slate-100">
                                    <Moon className="w-5 h-5" />
                                </div>
                                {theme === 'dark' && <Check className="w-5 h-5 text-blue-500" />}
                            </div>
                            <p className="font-semibold text-sm">Sombre</p>
                            <p className="text-xs text-slate-500">Moins fatiguant pour les yeux la nuit.</p>
                        </div>

                        {/* System Mode */}
                        <div
                            className={`cursor-pointer rounded-xl border-2 p-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-all ${theme === 'system' ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-transparent bg-white/40 dark:bg-white/5'}`}
                            onClick={() => setTheme('system')}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="p-2 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700">
                                    <Monitor className="w-5 h-5" />
                                </div>
                                {theme === 'system' && <Check className="w-5 h-5 text-blue-500" />}
                            </div>
                            <p className="font-semibold text-sm">Système</p>
                            <p className="text-xs text-slate-500">S'adapte automatiquement à votre appareil.</p>
                        </div>

                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
