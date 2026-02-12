import { getBadgeuseUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { EmployeeAIChatWidget } from '../components/employee-ai-chat'

export default async function PrivateLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const user = await getBadgeuseUser()

    if (!user) {
        redirect('/badgeuse/login')
    }

    return (
        <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
            <EmployeeAIChatWidget />
        </div>
    )
}
