import { PlanningBoard } from './components/planning-board'

export default function PlanningPage() {
    return (
        <div className="h-[calc(100vh-100px)]">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Planning</h1>
                <p className="text-gray-500 dark:text-slate-400">Gestion des horaires (Glisser-déposer pour modifier)</p>
            </div>
            <PlanningBoard />
        </div>
    )
}
