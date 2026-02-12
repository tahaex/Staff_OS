import { StocksTable } from './stocks-table'
import { StocksDialog } from './stocks-dialog'
import { StocksImportDialog } from './stocks-import-dialog'
import { InventoryItem } from '@/types/inventory'

async function getStocks() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/stocks`, {
            cache: 'no-store'
        })
        if (!res.ok) return []
        return res.json()
    } catch {
        return []
    }
}

export default async function StocksPage() {
    const items: InventoryItem[] = await getStocks()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestion des Stocks</h1>
                    <p className="text-gray-500 dark:text-slate-400">Suivez l'inventaire et les seuils d'alerte.</p>
                </div>
                <div className="flex gap-2">
                    <StocksImportDialog />
                    <StocksDialog />
                </div>
            </div>

            <div className="glass-card border-none">
                <StocksTable items={items} />
            </div>
        </div>
    )
}
