import { SettingsForm } from './settings-form'
import { AppearanceTab } from './appearance-tab'
import { SystemTab } from './system-tab'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Paramètres</h1>
                <p className="text-gray-500 dark:text-slate-400">Configuration générale du restaurant.</p>
            </div>

            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/40 dark:bg-white/5 border border-white/20 rounded-xl p-1 h-12">
                    <TabsTrigger value="general" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Général</TabsTrigger>
                    <TabsTrigger value="appearance" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Apparence</TabsTrigger>
                    <TabsTrigger value="system" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Système</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                    <SettingsForm />
                </TabsContent>

                <TabsContent value="appearance" className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                    <AppearanceTab />
                </TabsContent>

                <TabsContent value="system" className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                    <SystemTab />
                </TabsContent>
            </Tabs>
        </div>
    )
}
