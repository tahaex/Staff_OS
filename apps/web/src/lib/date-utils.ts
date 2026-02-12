// Server-safe date range utilities

export function getDateRange(range: string): { start: string; end: string } {
    const now = new Date()
    const today = now.toISOString().split('T')[0]

    switch (range) {
        case 'today':
            return { start: today, end: today }
        case 'yesterday': {
            const yesterday = new Date(now)
            yesterday.setDate(yesterday.getDate() - 1)
            const yest = yesterday.toISOString().split('T')[0]
            return { start: yest, end: yest }
        }
        case 'week': {
            const weekStart = new Date(now)
            weekStart.setDate(now.getDate() - now.getDay() + 1) // Monday
            return { start: weekStart.toISOString().split('T')[0], end: today }
        }
        case 'month': {
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
            return { start: monthStart.toISOString().split('T')[0], end: today }
        }
        case 'all':
        default:
            return { start: '2020-01-01', end: today }
    }
}
