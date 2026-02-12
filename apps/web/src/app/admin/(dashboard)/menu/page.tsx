import { MenuTable } from './menu-table'
import { MenuDialog } from './menu-dialog'
import { MenuImportDialog } from './menu-import-dialog'
import { MenuItem } from '@/types/menu'

async function getMenu() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/menu`, {
            cache: 'no-store'
        })
        if (!res.ok) return []
        return res.json()
    } catch {
        return []
    }
}

export default async function MenuPage() {
    const items: MenuItem[] = await getMenu()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestion du Menu</h1>
                    <p className="text-gray-500 dark:text-slate-400">Gerez vos plats et categories.</p>
                </div>
                <div className="flex gap-2">
                    <MenuImportDialog />
                    <MenuDialog />
                </div>
            </div>

            <div className="glass-card border-none">
                <MenuTable items={items} />
            </div>
        </div>
    )
}
