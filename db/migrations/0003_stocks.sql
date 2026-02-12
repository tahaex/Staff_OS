-- =============================================================================
-- Restaurant Luxe - Stocks Database Migration
-- Version: 0003_stocks.sql
-- =============================================================================

-- =============================================================================
-- INVENTORY_ITEMS
-- =============================================================================
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    nom VARCHAR(150) NOT NULL,
    categorie VARCHAR(50), -- ex: 'Frais', 'Sec', 'Boisson', 'Entretien'
    unite VARCHAR(20) DEFAULT 'unite', -- ex: 'kg', 'l', 'unite', 'boite'
    quantite_actuelle DECIMAL(10,3) DEFAULT 0,
    seuil_alerte DECIMAL(10,3),
    fournisseur_prefere_id UUID REFERENCES fournisseurs(id),
    prix_unitaire_moyen DECIMAL(10,2),
    dernier_inventaire DATE,
    actif BOOLEAN DEFAULT true,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- INVENTORY_MOVEMENTS (Optional tracking)
-- =============================================================================
CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
    type_mouvement VARCHAR(20) NOT NULL, -- 'entree', 'sortie', 'perte', 'inventaire'
    quantite DECIMAL(10,3) NOT NULL,
    date_mouvement TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    effectue_par UUID REFERENCES collaborateurs(id),
    commentaire TEXT
);

CREATE INDEX idx_inventory_restaurant ON inventory_items(restaurant_id);
CREATE INDEX idx_inventory_fournisseur ON inventory_items(fournisseur_prefere_id);
