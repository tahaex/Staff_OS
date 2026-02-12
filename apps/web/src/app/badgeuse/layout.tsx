import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Badgeuse - Restaurant Luxe',
    description: 'Portail employe - Pointage et planning',
}

export default function BadgeuseRootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen">
            {children}
        </div>
    )
}
