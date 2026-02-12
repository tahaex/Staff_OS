export interface MenuCategory {
    id: string
    restaurant_id?: string
    nom: string
    description?: string
    active: boolean
    ordre: number
    image_id?: string
}

export interface MenuItem {
    id: string
    categorie_id: {
        id: string
        nom: string
    } | string | null
    restaurant_id?: string
    nom: string
    description?: string
    prix: number
    image_id?: string
    disponible: boolean
    ordre: number
    allergenes?: string[]
}
