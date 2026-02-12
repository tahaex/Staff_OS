export interface ChecklistModel {
    id: string
    restaurant_id?: string
    nom: string
    description?: string
    shift?: string
    frequence: 'quotidien' | 'hebdomadaire' | 'mensuel'
    actif: boolean
    ordre: number
    items?: ChecklistItem[]
}

export interface ChecklistItem {
    id: string
    modele_id: string
    ordre: number
    libelle: string
    type_reponse: 'case' | 'texte' | 'photo' | 'nombre'
    obligatoire: boolean
    zone?: string
}
