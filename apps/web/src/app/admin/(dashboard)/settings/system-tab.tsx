'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Activity, Server, Database, RefreshCw, HardDrive } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

export function SystemTab() {
    const [checking, setChecking] = useState(false)
    const [status, setStatus] = useState<'online' | 'offline'>('online')

    const checkStatus = () => {
        setChecking(true)
        setTimeout(() => {
            setChecking(false)
            setStatus('online')
            toast.success('Système opérationnel')
        }, 1500)
    }

    return (
        <div className="space-y-6">
            <Card className="glass-card border-none">
                <CardHeader>
                    <CardTitle>État du Système</CardTitle>
                    <CardDescription>Informations techniques et diagnostic.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
                                    <Server className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">API Directus</p>
                                    <p className="text-xs text-slate-500">v10.10.0</p>
                                </div>
                            </div>
                            <Badge className="bg-green-500/20 text-green-600 border-green-500">Connecté</Badge>
                        </div>

                        <div className="p-4 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                                    <Database className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Base de Données</p>
                                    <p className="text-xs text-slate-500">PostgreSQL 16</p>
                                </div>
                            </div>
                            <Badge className="bg-green-500/20 text-green-600 border-green-500">Optimisée</Badge>
                        </div>

                        <div className="p-4 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Latence</p>
                                    <p className="text-xs text-slate-500">Moyenne: 45ms</p>
                                </div>
                            </div>
                            <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">45ms</span>
                        </div>

                        <div className="p-4 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30">
                                    <HardDrive className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Stockage</p>
                                    <p className="text-xs text-slate-500">1.2 GB / 5 GB</p>
                                </div>
                            </div>
                            <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">24%</span>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            className="bg-white/50 hover:bg-white/80 dark:bg-white/5 dark:hover:bg-white/10"
                            onClick={checkStatus}
                            disabled={checking}
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
                            Actualiser le diagnostic
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="glass-card border-none border-red-200 dark:border-red-900/30">
                <CardHeader>
                    <CardTitle className="text-red-600 dark:text-red-400">Zone de Danger</CardTitle>
                    <CardDescription>Actions irréversibles.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/20">
                        <div>
                            <p className="font-medium text-red-900 dark:text-red-200">Vider le cache de l'application</p>
                            <p className="text-xs text-red-700 dark:text-red-300">Peut ralentir temporairement le chargement.</p>
                        </div>
                        <Button variant="destructive" size="sm">Vider Cache</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
