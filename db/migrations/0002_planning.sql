-- =============================================================================
-- Restaurant Luxe - Migration 0002
-- Add Planning Table (IA7)
-- Date: 2025-12-28
-- =============================================================================

CREATE TABLE plannings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    date_travail DATE NOT NULL,
    heure_debut TIME,
    heure_fin TIME,
    poste VARCHAR(50),
    shift VARCHAR(20) CHECK (shift IN ('ouverture', 'transition', 'fermeture')),
    statut VARCHAR(20) DEFAULT 'prevu' CHECK (statut IN ('prevu', 'confirme', 'annule', 'modifie')),
    commentaire TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID,
    UNIQUE (collaborateur_id, date_travail, shift)
);

CREATE INDEX idx_plannings_restaurant_date ON plannings(restaurant_id, date_travail);
CREATE INDEX idx_plannings_collaborateur ON plannings(collaborateur_id);

-- Verification
SELECT 'SUCCESS: plannings table created' AS status;
