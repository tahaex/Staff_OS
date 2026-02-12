export interface Employee {
    id: string
    prenom: string
    nom: string
    role: string
    avatar?: string
}

export interface Shift {
    id: string
    collaborateur_id: Employee | string // ID when sending, Object when receiving
    date_travail: string
    heure_arrivee: string
    heure_depart: string | null
    statut?: string
}

export type DayShifts = {
    date: string
    shifts: Shift[]
}
