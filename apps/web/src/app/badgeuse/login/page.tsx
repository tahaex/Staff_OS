'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Clock, Delete, LogIn, ListChecks } from 'lucide-react'

export default function BadgeusePage() {
    const [pin, setPin] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handlePinInput = (digit: string) => {
        if (pin.length < 4) {
            setPin(prev => prev + digit)
            setError('')
        }
    }

    const handleDelete = () => {
        setPin(prev => prev.slice(0, -1))
    }

    const handleClear = () => {
        setPin('')
        setError('')
    }

    const handleSubmit = async () => {
        if (pin.length !== 4) {
            setError('Entrez un code a 4 chiffres')
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/badgeuse/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin }),
            })

            const data = await response.json()

            if (response.ok) {
                router.push(`/badgeuse/dashboard?id=${data.collaborateur_id}`)
            } else {
                setError(data.error || 'Code invalide')
                setPin('')
            }
        } catch {
            setError('Erreur de connexion')
            setPin('')
        } finally {
            setLoading(false)
        }
    }

    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '']

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Clock className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Restaurant Luxe
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        Entrez votre code PIN pour acceder
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* PIN Display */}
                    <div className="flex justify-center gap-3">
                        {[0, 1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${pin.length > i
                                    ? 'bg-blue-500 border-blue-400 text-white'
                                    : 'bg-slate-700 border-slate-600 text-slate-500'
                                    }`}
                            >
                                {pin.length > i ? '•' : ''}
                            </div>
                        ))}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="text-center text-red-400 text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {/* Keypad */}
                    <div className="grid grid-cols-3 gap-3">
                        {digits.map((digit, index) => (
                            digit !== '' ? (
                                <Button
                                    key={index}
                                    variant="outline"
                                    className="h-14 text-xl font-semibold bg-slate-700 border-slate-600 text-white hover:bg-slate-600 hover:border-slate-500"
                                    onClick={() => handlePinInput(digit)}
                                    disabled={loading}
                                >
                                    {digit}
                                </Button>
                            ) : index === 9 ? (
                                <Button
                                    key={index}
                                    variant="outline"
                                    className="h-14 bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"
                                    onClick={handleClear}
                                    disabled={loading}
                                >
                                    C
                                </Button>
                            ) : (
                                <Button
                                    key={index}
                                    variant="outline"
                                    className="h-14 bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"
                                    onClick={handleDelete}
                                    disabled={loading}
                                >
                                    <Delete className="w-5 h-5" />
                                </Button>
                            )
                        ))}
                    </div>

                    {/* Submit Button */}
                    <Button
                        className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                        onClick={handleSubmit}
                        disabled={pin.length !== 4 || loading}
                    >
                        {loading ? (
                            <span className="animate-pulse">Connexion...</span>
                        ) : (
                            <>
                                <LogIn className="w-5 h-5 mr-2" />
                                Entrer
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
