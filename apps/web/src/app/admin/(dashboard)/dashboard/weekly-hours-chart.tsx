'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

export function WeeklyHoursChart({ data }: { data: { day: string; hours: number }[] }) {
    const chartConfig = {
        hours: {
            label: 'Heures',
            color: 'hsl(var(--chart-1))',
        },
    } satisfies ChartConfig

    return (
        <Card className="glass-card bg-white/50 dark:bg-white/5 h-full border-none shadow-none">
            <CardHeader>
                <CardTitle>Heures de la semaine</CardTitle>
                <CardDescription>Total des heures travaillees par jour</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                    <BarChart accessibilityLayer data={data} margin={{ bottom: 20 }}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="day"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value}h`}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar
                            dataKey="hours"
                            fill="var(--color-chart-1)"
                            radius={4}
                            barSize={40}
                        />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
