'use client'

import { useState, useEffect } from 'react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Bell } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'

interface Notification {
    id: string
    title: string
    message: string
    date: string
    read: boolean
    type: 'warning' | 'info' | 'error'
    link?: string
}

interface NotificationsProps {
    collaborateurId?: string
}

export function Notifications({ collaborateurId }: NotificationsProps) {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)
    const router = useRouter()

    const fetchNotifications = async () => {
        try {
            const url = collaborateurId
                ? `/api/admin/notifications?collaborateurId=${collaborateurId}`
                : '/api/admin/notifications'
            const response = await fetch(url)
            const data = await response.json()
            setNotifications(data.notifications || [])
        } catch (error) {
            console.error('Error fetching notifications:', error)
        } finally {
            setLoading(false)
        }
    }

    // Initial fetch
    useEffect(() => {
        fetchNotifications()

        // Refresh every minute
        const interval = setInterval(fetchNotifications, 60000)
        return () => clearInterval(interval)
    }, [])

    // Refresh when opening popover
    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen)
        if (isOpen) {
            fetchNotifications()
        }
    }

    const unreadCount = notifications.filter(n => !n.read).length

    const handleNotificationClick = (notification: Notification) => {
        setOpen(false)
        if (notification.link) {
            router.push(notification.link)
        }
    }

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative text-gray-500 dark:text-slate-400">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700" align="end">
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-slate-700">
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</h4>
                    {unreadCount > 0 && (
                        <Badge variant="secondary" className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300">
                            {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                        </Badge>
                    )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-sm text-gray-500 dark:text-slate-400">
                            Chargement...
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500 dark:text-slate-400">
                            Aucune notification
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100 dark:divide-slate-700">
                            {notifications.map((notification) => (
                                <button
                                    key={notification.id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className="w-full text-left p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                                >
                                    <div className="flex gap-3">
                                        <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${notification.type === 'error' ? 'bg-red-500' :
                                            notification.type === 'warning' ? 'bg-orange-500' :
                                                'bg-blue-500'
                                            }`} />
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white leading-none">
                                                {notification.title}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-2">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-gray-400 dark:text-slate-500 text-right">
                                                {timeAgo(notification.date)}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}

function timeAgo(dateStr: string) {
    const date = new Date(dateStr)
    const now = new Date()
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (seconds < 60) return 'A l\'instant'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `Il y a ${minutes} min`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `Il y a ${hours}h`
    const days = Math.floor(hours / 24)
    return `Il y a ${days}j`
}
