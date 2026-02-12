'use client'

import * as React from 'react'
import { Label, Pie, PieChart } from 'recharts'

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart'

export function EmployeesStatusChart({ activeCount, totalCount }: { activeCount: number, totalCount: number }) {
    const inactiveCount = totalCount - activeCount

    const chartData = [
        { status: 'Actifs', count: activeCount, fill: 'var(--color-chart-2)' },
        { status: 'Inactifs', count: inactiveCount, fill: 'var(--color-muted)' },
    ]

    const chartConfig = {
        count: {
            label: 'Employes',
        },
        active: {
            label: 'Actifs',
            color: 'hsl(var(--chart-2))',
        },
        inactive: {
            label: 'Inactifs',
            color: 'hsl(var(--muted))',
        },
    } satisfies ChartConfig

    return (
        <Card className="glass-card bg-white/50 dark:bg-white/5 flex flex-col h-full border-none shadow-none">
            <CardHeader className="items-center pb-0">
                <CardTitle>Statut des Employes</CardTitle>
                <CardDescription>Vue d'ensemble de l'effectif</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square max-h-[250px]"
                >
                    <PieChart>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Pie
                            data={chartData}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={60}
                            strokeWidth={5}
                        >
                            <Label
                                content={({ viewBox }) => {
                                    if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                                        return (
                                            <text
                                                x={viewBox.cx}
                                                y={viewBox.cy}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                            >
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={viewBox.cy}
                                                    className="fill-foreground text-3xl font-bold"
                                                >
                                                    {totalCount}
                                                </tspan>
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={(viewBox.cy || 0) + 24}
                                                    className="fill-muted-foreground"
                                                >
                                                    Employes
                                                </tspan>
                                            </text>
                                        )
                                    }
                                }}
                            />
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
