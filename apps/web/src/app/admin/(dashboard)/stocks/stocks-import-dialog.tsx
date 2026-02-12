'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, FileText, AlertTriangle, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { ScrollArea } from "@/components/ui/scroll-area"

export function StocksImportDialog() {
    const [open, setOpen] = useState(false)
    const [csvData, setCsvData] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const parseCSV = (text: string) => {
        const lines = text.split('\n')
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase())

        const result = []
        for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue

            // Simple comma split (warning: doesn't handle commas inside quotes)
            const currentline = lines[i].split(',')
            const obj: any = {}

            // Map known headers
            for (let j = 0; j < headers.length; j++) {
                const header = headers[j]
                let value = currentline[j]?.trim()

                if (header === 'quantite' || header === 'seuil') {
                    obj[header] = value ? parseFloat(value) : 0
                } else {
                    obj[header] = value || ''
                }
            }

            // Basic validation
            if (obj.nom) {
                result.push({
                    nom: obj.nom,
                    categorie: obj.categorie || 'Autre',
                    quantite: obj.quantite || 0,
                    unite: obj.unite || 'unite',
                    seuil_alerte: obj.seuil || obj.seuil_alerte || 5
                })
            }
        }
        return result
    }

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const text = event.target?.result as string
            const data = parseCSV(text)
            setCsvData(data)
            if (data.length === 0) {
                toast.error("Aucune donnée valide trouvée dans le CSV")
            } else {
                toast.success(`${data.length} articles trouvés`)
            }
        }
        reader.readAsText(file)
    }

    const handleImport = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/admin/stocks/import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: csvData }),
            })

            if (response.ok) {
                toast.success('Import réussi !')
                setOpen(false)
                setCsvData([])
                router.refresh()
            } else {
                const error = await response.json()
                toast.error('Erreur lors de l\'import: ' + error.message)
            }
        } catch {
            toast.error('Erreur de connexion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 gap-2">
                    <Upload className="w-4 h-4" />
                    Importer CSV
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] glass-panel bg-white/95 dark:bg-slate-900/95 border-slate-200 dark:border-white/10">
                <DialogHeader>
                    <DialogTitle>Importer Stocks (CSV)</DialogTitle>
                    <DialogDescription>
                        Format attendu: <code>nom, categorie, quantite, unite, seuil</code>
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {!csvData.length ? (
                        <div className="border-2 border-dashed border-slate-300 dark:border-white/20 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center">
                                <FileText className="w-6 h-6 text-slate-400" />
                            </div>
                            <div>
                                <Label htmlFor="file" className="cursor-pointer text-blue-500 hover:text-blue-600 font-medium">
                                    Cliquez pour choisir un fichier .csv
                                </Label>
                                <Input
                                    id="file"
                                    type="file"
                                    accept=".csv"
                                    className="hidden"
                                    onChange={handleFileUpload}
                                />
                                <p className="text-sm text-slate-400 mt-2">ou glissez-le ici</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-white/5 p-3 rounded text-xs text-left font-mono text-slate-500 w-full max-w-sm">
                                Exemple:<br />
                                nom, categorie, quantite, unite, seuil<br />
                                Tomates, Legumes, 50, kg, 10<br />
                                Coca Cola, Boissons, 100, canettes, 24
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Check className="w-4 h-4 text-green-500" />
                                    {csvData.length} articles prêts à importer
                                </h3>
                                <Button variant="ghost" size="sm" onClick={() => setCsvData([])} className="text-red-500 hover:text-red-600">
                                    Annuler
                                </Button>
                            </div>

                            <div className="border rounded-md h-[300px] overflow-hidden">
                                <ScrollArea className="h-full">
                                    <Table>
                                        <TableHeader className="sticky top-0 bg-slate-100 dark:bg-slate-800 z-10">
                                            <TableRow>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Catégorie</TableHead>
                                                <TableHead>Quantité</TableHead>
                                                <TableHead>Seuil</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {csvData.map((item, idx) => (
                                                <TableRow key={idx} className={item.quantite < 0 ? "bg-red-50 dark:bg-red-900/10" : ""}>
                                                    <TableCell className="font-medium">{item.nom}</TableCell>
                                                    <TableCell>{item.categorie}</TableCell>
                                                    <TableCell>{item.quantite} {item.unite}</TableCell>
                                                    <TableCell>{item.seuil_alerte}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Fermer</Button>
                    <Button onClick={handleImport} disabled={!csvData.length || loading}>
                        {loading ? 'Importation...' : 'Confirmer Import'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
