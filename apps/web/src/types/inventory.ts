export interface InventoryItem {
    id: string
    restaurant_id?: string
    nom: string
    categorie?: string
    unite: string
    quantite_actuelle: number
    seuil_alerte?: number
    fournisseur_prefere_id?: {
        id: string
        nom: string
    } | string
    prix_unitaire_moyen?: number
    actif: boolean
}
