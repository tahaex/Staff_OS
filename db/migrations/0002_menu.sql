-- =============================================================================
-- Restaurant Luxe - Menu Database Migration
-- Version: 0002_menu.sql
-- =============================================================================

-- =============================================================================
-- MENU_CATEGORIES
-- =============================================================================
CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    active BOOLEAN DEFAULT true,
    ordre INTEGER DEFAULT 0,
    image_id UUID,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- MENU_ITEMS (PLATS)
-- =============================================================================
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    categorie_id UUID REFERENCES menu_categories(id) ON DELETE SET NULL,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    prix DECIMAL(10,2) NOT NULL,
    image_id UUID,
    disponible BOOLEAN DEFAULT true,
    ordre INTEGER DEFAULT 0,
    allergenes JSONB, -- Stocker sous forme de tableau JSON ["gluten", "lait"]
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

CREATE INDEX idx_menu_items_categorie ON menu_items(categorie_id);
CREATE INDEX idx_menu_categoires_restaurant ON menu_categories(restaurant_id);
