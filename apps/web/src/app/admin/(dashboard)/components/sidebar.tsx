'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    Clock,
    FileClock,
    Calendar,
    CalendarOff,
    Users,
    UtensilsCrossed,
    Package,
    BarChart3,
    Settings,
    ClipboardCheck,
    LogOut,
    Menu,
    X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { Notifications } from './notifications'
import { useState } from 'react'
import { toast } from 'sonner'

interface AdminSidebarProps {
    user: any
}

const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/planning', label: 'Planning', icon: Calendar },
    { href: '/admin/pointages', label: 'Pointages', icon: Clock },
    { href: '/admin/hours', label: 'Heures', icon: FileClock },
    { href: '/admin/absences', label: 'Absences', icon: CalendarOff },
    { href: '/admin/employees', label: 'Employes', icon: Users },
    { href: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    { href: '/admin/stocks', label: 'Stocks', icon: Package },
    { href: '/admin/reports', label: 'Rapports', icon: BarChart3 },
    { href: '/admin/checklists', label: 'Checklists', icon: ClipboardCheck },
    { href: '/admin/settings', label: 'Parametres', icon: Settings },
]

export function AdminSidebar({ user }: AdminSidebarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const [mobileOpen, setMobileOpen] = useState(false)

    const handleLogout = async () => {
        try {
            await fetch('/api/admin/logout', { method: 'POST' })
            toast.success('Deconnexion reussie')
            router.push('/admin/login')
        } catch {
            toast.error('Erreur lors de la deconnexion')
        }
    }

    const SidebarContent = () => (
        <>
            {/* Logo */}
            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Restaurant Luxe</h1>
                <p className="text-gray-500 dark:text-slate-400 text-sm">Administration</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${isActive
                                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-white/5 hover:translate-x-1'
                                }`}
                            onClick={() => setMobileOpen(false)}
                        >
                            <item.icon className={`w-5 h-5 ${isActive ? 'text-orange-500 dark:text-orange-400' : 'text-slate-400'}`} />
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            {/* User Info */}
            <div className="p-4 border-t border-slate-700 dark:border-slate-700">
                <div className="mb-3 px-4 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                        <p className="text-slate-900 dark:text-white font-medium truncate">
                            {user.first_name} {user.last_name}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-sm truncate">{user.email}</p>
                    </div>
                    <div className="flex gap-2">
                        <Notifications />
                        <ThemeToggle />
                    </div>
                </div>
                <Button
                    variant="outline"
                    className="w-full border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    onClick={handleLogout}
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Deconnexion
                </Button>
            </div>
        </>
    )

    return (
        <>
            {/* Mobile toggle - Premium Glass Button */}
            <Button
                variant="outline"
                size="icon"
                className="fixed top-4 left-4 z-50 md:hidden h-12 w-12 rounded-full border-none bg-white/80 dark:bg-[#1a1f3c]/80 backdrop-blur-xl shadow-lg text-slate-800 dark:text-white"
                onClick={() => setMobileOpen(!mobileOpen)}
            >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar (Floating Desktop & Mobile) */}
            <aside className={`
                fixed md:static inset-y-0 left-0 z-40
                w-64
                bg-white/80 dark:bg-[#1a1f3c]/90 
                backdrop-blur-xl 
                border border-white/20 dark:border-white/10
                m-4 rounded-3xl 
                flex flex-col shadow-2xl
                transform transition-transform duration-300 ease-in-out
                md:translate-x-0
                ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <SidebarContent />
            </aside>
        </>
    )
}
