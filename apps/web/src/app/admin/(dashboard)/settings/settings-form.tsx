'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { RestaurantSettings } from '@/types/settings'

export function SettingsForm() {
    const [settings, setSettings] = useState<RestaurantSettings | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const router = useRouter()

    useEffect(() => {
        fetch('/api/admin/settings')
            .then(res => res.json())
            .then(data => {
                if (data.error) throw new Error(data.error)
                setSettings(data)
            })
            .catch(() => toast.error('Erreur chargement'))
            .finally(() => setLoading(false))
    }, [])

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!settings) return
        setSaving(true)

        const formData = new FormData(event.currentTarget)
        const data = {
            id: settings.id,
            nom: formData.get('nom'),
            adresse: formData.get('adresse'),
            telephone: formData.get('telephone'),
            email: formData.get('email'),
        }

        try {
            const response = await fetch('/api/admin/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (response.ok) {
                toast.success('Parametres mis a jour')
                router.refresh()
            } else {
                toast.error('Erreur de sauvegarde')
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div>Chargement...</div>
    if (!settings) return <div>Configuration introuvable.</div>

    return (
        <Card className="glass-card border-none">
            <CardContent className="pt-6">
                <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
                    <div className="space-y-2">
                        <Label htmlFor="nom">Nom du Restaurant</Label>
                        <Input id="nom" name="nom" defaultValue={settings.nom} required className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="adresse">Adresse</Label>
                        <Input id="adresse" name="adresse" defaultValue={settings.adresse} required className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="telephone">Telephone</Label>
                        <Input id="telephone" name="telephone" defaultValue={settings.telephone} className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email de contact</Label>
                        <Input id="email" name="email" type="email" defaultValue={settings.email} className="bg-white/50 dark:bg-slate-950/50 border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-blue-400" />
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                            {saving ? 'Sauvegarde...' : 'Enregistrer les modifications'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
