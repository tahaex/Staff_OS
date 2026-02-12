-- =============================================================================
-- Restaurant Luxe - Clean Database Migration
-- Version: 0001_init.sql
-- =============================================================================

-- Drop test table if exists
DROP TABLE IF EXISTS test_table;

-- Drop all custom tables (CASCADE handles dependencies)
DROP TABLE IF EXISTS checklist_reponses CASCADE;
DROP TABLE IF EXISTS checklist_executions CASCADE;
DROP TABLE IF EXISTS checklist_items CASCADE;
DROP TABLE IF EXISTS checklist_modeles CASCADE;
DROP TABLE IF EXISTS rh_evaluation_criteres CASCADE;
DROP TABLE IF EXISTS rh_evaluations CASCADE;
DROP TABLE IF EXISTS rh_onboarding_etapes CASCADE;
DROP TABLE IF EXISTS rh_onboarding CASCADE;
DROP TABLE IF EXISTS rh_pauses CASCADE;
DROP TABLE IF EXISTS rh_absences CASCADE;
DROP TABLE IF EXISTS rh_pointages CASCADE;
DROP TABLE IF EXISTS maintenance_anomalies CASCADE;
DROP TABLE IF EXISTS transitions_manager CASCADE;
DROP TABLE IF EXISTS fournisseurs CASCADE;
DROP TABLE IF EXISTS disponibilites CASCADE;
DROP TABLE IF EXISTS collaborateurs CASCADE;
DROP TABLE IF EXISTS restaurants CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- RESTAURANTS
-- =============================================================================
CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(255) NOT NULL,
    adresse TEXT,
    telephone VARCHAR(50),
    email VARCHAR(255),
    actif BOOLEAN DEFAULT true,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- COLLABORATEURS
-- =============================================================================
CREATE TABLE collaborateurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    prenom VARCHAR(100) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    telephone VARCHAR(50),
    type_contrat VARCHAR(50),
    heures_contrat_hebdo DECIMAL(5,2),
    taux_horaire_brut DECIMAL(10,2),
    date_embauche DATE,
    date_fin_periode_essai DATE,
    statut VARCHAR(50) DEFAULT 'actif',
    role VARCHAR(50) DEFAULT 'equipier',
    photo_id UUID,
    code_pin VARCHAR(10),
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- DISPONIBILITES
-- =============================================================================
CREATE TABLE disponibilites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id) ON DELETE CASCADE,
    jour_semaine VARCHAR(10),
    heure_debut TIME,
    heure_fin TIME,
    semaine_valide_depuis DATE,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_POINTAGES
-- =============================================================================
CREATE TABLE rh_pointages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    date_travail DATE NOT NULL,
    shift VARCHAR(20),
    heure_arrivee TIME,
    heure_depart TIME,
    heures_travaillees DECIMAL(5,2),
    statut VARCHAR(20) DEFAULT 'en_cours',
    valide_par UUID REFERENCES collaborateurs(id),
    valide_le TIMESTAMP WITH TIME ZONE,
    commentaire TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID,
    UNIQUE (collaborateur_id, date_travail, shift)
);

-- =============================================================================
-- RH_PAUSES
-- =============================================================================
CREATE TABLE rh_pauses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pointage_id UUID NOT NULL REFERENCES rh_pointages(id) ON DELETE CASCADE,
    type_pause VARCHAR(20),
    heure_debut TIME NOT NULL,
    heure_fin TIME,
    duree_minutes INTEGER,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_ABSENCES
-- =============================================================================
CREATE TABLE rh_absences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    type_absence VARCHAR(50),
    motif TEXT,
    statut VARCHAR(20) DEFAULT 'en_attente',
    justificatif_id UUID,
    valide_par UUID REFERENCES collaborateurs(id),
    valide_le TIMESTAMP WITH TIME ZONE,
    commentaire_validation TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- CHECKLIST_MODELES
-- =============================================================================
CREATE TABLE checklist_modeles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    nom VARCHAR(255) NOT NULL,
    description TEXT,
    shift VARCHAR(20),
    frequence VARCHAR(20) DEFAULT 'quotidien',
    actif BOOLEAN DEFAULT true,
    ordre INTEGER DEFAULT 0,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- CHECKLIST_ITEMS
-- =============================================================================
CREATE TABLE checklist_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    modele_id UUID NOT NULL REFERENCES checklist_modeles(id) ON DELETE CASCADE,
    ordre INTEGER DEFAULT 0,
    libelle TEXT NOT NULL,
    type_reponse VARCHAR(20),
    obligatoire BOOLEAN DEFAULT true,
    zone VARCHAR(50),
    valeur_min DECIMAL(10,2),
    valeur_max DECIMAL(10,2),
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- CHECKLIST_EXECUTIONS
-- =============================================================================
CREATE TABLE checklist_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    modele_id UUID NOT NULL REFERENCES checklist_modeles(id),
    date_execution DATE NOT NULL,
    shift VARCHAR(20),
    executee_par UUID NOT NULL REFERENCES collaborateurs(id),
    heure_debut TIMESTAMP WITH TIME ZONE,
    heure_fin TIMESTAMP WITH TIME ZONE,
    statut VARCHAR(20) DEFAULT 'en_cours',
    score_conformite INTEGER,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID,
    UNIQUE (restaurant_id, date_execution, shift, modele_id)
);

-- =============================================================================
-- CHECKLIST_REPONSES
-- =============================================================================
CREATE TABLE checklist_reponses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    execution_id UUID NOT NULL REFERENCES checklist_executions(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES checklist_items(id),
    valeur TEXT,
    conforme BOOLEAN,
    photo_id UUID,
    commentaire TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- MAINTENANCE_ANOMALIES
-- =============================================================================
CREATE TABLE maintenance_anomalies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    signalee_par UUID NOT NULL REFERENCES collaborateurs(id),
    date_signalement TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT NOT NULL,
    zone VARCHAR(50),
    priorite VARCHAR(20) DEFAULT 'normale',
    photo_id UUID,
    statut VARCHAR(20) DEFAULT 'signale',
    resolue_par UUID REFERENCES collaborateurs(id),
    date_resolution TIMESTAMP WITH TIME ZONE,
    commentaire_resolution TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_ONBOARDING
-- =============================================================================
CREATE TABLE rh_onboarding (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    date_debut DATE NOT NULL,
    date_fin_prevue DATE,
    manager_referent_id UUID REFERENCES collaborateurs(id),
    statut VARCHAR(20) DEFAULT 'en_cours',
    score_global INTEGER,
    commentaire_final TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_ONBOARDING_ETAPES
-- =============================================================================
CREATE TABLE rh_onboarding_etapes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    onboarding_id UUID NOT NULL REFERENCES rh_onboarding(id) ON DELETE CASCADE,
    semaine INTEGER NOT NULL,
    poste VARCHAR(50),
    objectif TEXT,
    resultat VARCHAR(20),
    valide_par UUID REFERENCES collaborateurs(id),
    valide_le DATE,
    commentaire TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_EVALUATIONS
-- =============================================================================
CREATE TABLE rh_evaluations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    collaborateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    evaluateur_id UUID NOT NULL REFERENCES collaborateurs(id),
    date_evaluation DATE NOT NULL,
    shift VARCHAR(20),
    type_evaluation VARCHAR(50),
    note_globale INTEGER,
    remarques TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- RH_EVALUATION_CRITERES
-- =============================================================================
CREATE TABLE rh_evaluation_criteres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    evaluation_id UUID NOT NULL REFERENCES rh_evaluations(id) ON DELETE CASCADE,
    critere TEXT NOT NULL,
    niveau VARCHAR(20),
    commentaire TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- TRANSITIONS_MANAGER
-- =============================================================================
CREATE TABLE transitions_manager (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    date_transition DATE NOT NULL,
    manager_matin_id UUID REFERENCES collaborateurs(id),
    manager_soir_id UUID REFERENCES collaborateurs(id),
    heure_passation TIME,
    stock_pain INTEGER,
    stock_smash INTEGER,
    stock_oignon_cara BOOLEAN,
    stock_salade BOOLEAN,
    plonge_ok BOOLEAN,
    remplissage_ok BOOLEAN,
    pauses_gerees BOOLEAN,
    cartons_sortis BOOLEAN,
    prep_a_faire TEXT,
    remarques TEXT,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- FOURNISSEURS
-- =============================================================================
CREATE TABLE fournisseurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    nom VARCHAR(255) NOT NULL,
    contact_nom VARCHAR(255),
    telephone VARCHAR(50),
    email VARCHAR(255),
    adresse TEXT,
    categorie VARCHAR(50),
    actif BOOLEAN DEFAULT true,
    cree_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cree_par UUID,
    modifie_le TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    modifie_par UUID
);

-- =============================================================================
-- INDEXES
-- =============================================================================
CREATE INDEX idx_collaborateurs_restaurant ON collaborateurs(restaurant_id);
CREATE INDEX idx_pointages_restaurant_date ON rh_pointages(restaurant_id, date_travail);
CREATE INDEX idx_pointages_collaborateur ON rh_pointages(collaborateur_id);
CREATE INDEX idx_absences_restaurant ON rh_absences(restaurant_id);
CREATE INDEX idx_checklist_exec_restaurant_date ON checklist_executions(restaurant_id, date_execution);
CREATE INDEX idx_anomalies_restaurant ON maintenance_anomalies(restaurant_id);

-- =============================================================================
-- SEED DATA
-- =============================================================================
INSERT INTO restaurants (nom, adresse) VALUES ('Restaurant Luxe', 'Adresse principale');

-- =============================================================================
-- VERIFICATION
-- =============================================================================
SELECT 'SUCCESS: ' || COUNT(*) || ' tables created' AS status 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name NOT LIKE 'directus_%';
