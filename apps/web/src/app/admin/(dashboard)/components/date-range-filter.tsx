'use client'

import { Button } from '@/components/ui/button'
import { Calendar, ChevronDown } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface DateRangeFilterProps {
    currentRange: string
    onRangeChange: (range: string) => void
}

const ranges = [
    { value: 'today', label: "Aujourd'hui" },
    { value: 'yesterday', label: 'Hier' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'all', label: 'Tout' },
]

export function DateRangeFilter({ currentRange, onRangeChange }: DateRangeFilterProps) {
    const currentLabel = ranges.find(r => r.value === currentRange)?.label || "Aujourd'hui"

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="glass border-none hover:bg-white/20 dark:hover:bg-white/10">
                    <Calendar className="w-4 h-4 mr-2" />
                    {currentLabel}
                    <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-card border-none">
                {ranges.map((range) => (
                    <DropdownMenuItem
                        key={range.value}
                        onClick={() => onRangeChange(range.value)}
                        className={`cursor-pointer ${currentRange === range.value ? 'bg-blue-500/20 text-blue-500' : ''}`}
                    >
                        {range.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
