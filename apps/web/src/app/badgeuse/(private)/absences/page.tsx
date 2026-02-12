import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { AbsencesContent } from './content'

interface AbsencesPageProps {
    searchParams: Promise<{ id?: string }>
}

export default async function AbsencesPage({ searchParams }: AbsencesPageProps) {
    const params = await searchParams
    const collaborateurId = params.id

    if (!collaborateurId) {
        redirect('/badgeuse')
    }

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Chargement...</div>}>
            <AbsencesContent collaborateurId={collaborateurId} />
        </Suspense>
    )
}
