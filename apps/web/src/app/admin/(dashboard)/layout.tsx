import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getCurrentUser } from '@/lib/auth'
import { AdminSidebar } from './components/sidebar'
import { AIChatWidget } from './components/ai-chat-widget'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Check authentication
    const cookieStore = await cookies()
    const token = cookieStore.get('directus_token')?.value

    if (!token) {
        redirect('/admin/login')
    }

    // Get user info
    const user = await getCurrentUser(token)

    if (!user) {
        redirect('/admin/login')
    }

    return (
        <div className="min-h-screen flex">
            <AdminSidebar user={user} />
            <main className="flex-1 p-8 pt-20 md:pt-8 overflow-auto">
                {children}
            </main>
            <AIChatWidget />
        </div>
    )
}
