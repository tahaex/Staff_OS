// Domain Types - Restaurant Luxe
// These types map to the PostgreSQL schema

// =============================================================================
// ENUMS
// =============================================================================

export type Shift = 'ouverture' | 'transition' | 'fermeture'
export type JourSemaine = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche'
export type TypeContrat = 'CDI' | 'CDD' | 'etudiant' | 'stagiaire' | 'extra'
export type StatutCollaborateur = 'actif' | 'en_periode_essai' | 'termine' | 'suspendu'
export type RoleCollaborateur = 'equipier' | 'manager' | 'admin'
export type StatutPointage = 'en_cours' | 'termine' | 'valide' | 'corrige' | 'anomalie'
export type TypePause = 'pause_normale' | 'repas'
export type TypeAbsence = 'maladie' | 'personnel' | 'conges' | 'formation' | 'autre'
export type StatutAbsence = 'en_attente' | 'valide' | 'refuse'
export type TypeReponse = 'oui_non' | 'texte' | 'photo' | 'temperature' | 'nombre'
export type Zone = 'cuisine' | 'salle' | 'plonge' | 'sanitaires' | 'stockage' | 'exterieur' | 'equipement' | 'autre'
export type Priorite = 'basse' | 'normale' | 'haute' | 'urgente'
export type StatutAnomalie = 'signale' | 'en_cours' | 'resolu' | 'annule'
export type StatutChecklist = 'en_cours' | 'terminee' | 'incomplete'
export type FrequenceChecklist = 'quotidien' | 'hebdomadaire' | 'mensuel'
export type StatutOnboarding = 'en_cours' | 'termine' | 'echec' | 'prolonge'
export type ResultatEtape = 'a_laise' | 'a_revoir' | 'non_evalue'
export type NiveauCritere = 'neant' | 'en_cours' | 'maitrise'
export type TypeEvaluation = 'open' | 'rush' | 'close' | 'mensuel' | 'periode_essai'
export type PosteOnboarding = 'plancha' | 'friteuse' | 'comptoir' | 'plonge' | 'salle' | 'caisse' | 'polyvalent'

// =============================================================================
// AUDIT FIELDS (common to all tables)
// =============================================================================

export interface AuditFields {
    cree_le?: string
    cree_par?: string
    modifie_le?: string
    modifie_par?: string
}

// =============================================================================
// CORE ENTITIES
// =============================================================================

export interface Restaurant extends AuditFields {
    id: string
    nom: string
    adresse?: string
    telephone?: string
    email?: string
    actif: boolean
}

export interface Collaborateur extends AuditFields {
    id: string
    restaurant_id: string
    prenom: string
    nom: string
    email?: string
    telephone?: string
    type_contrat?: TypeContrat
    heures_contrat_hebdo?: number
    taux_horaire_brut?: number
    date_embauche?: string
    date_fin_periode_essai?: string
    statut: StatutCollaborateur
    role: RoleCollaborateur
    photo_id?: string
    code_pin?: string
}

export interface Disponibilite extends AuditFields {
    id: string
    collaborateur_id: string
    jour_semaine: JourSemaine
    heure_debut?: string
    heure_fin?: string
    semaine_valide_depuis?: string
}

// =============================================================================
// IA1: TIME TRACKING
// =============================================================================

export interface RhPointage extends AuditFields {
    id: string
    restaurant_id: string
    collaborateur_id: string
    date_travail: string
    shift?: Shift
    heure_arrivee?: string
    heure_depart?: string
    heures_travaillees?: number
    statut: StatutPointage
    valide_par?: string
    valide_le?: string
    commentaire?: string
    // Relations
    collaborateur?: Collaborateur
}

export interface RhPause extends AuditFields {
    id: string
    pointage_id: string
    type_pause?: TypePause
    heure_debut: string
    heure_fin?: string
    duree_minutes?: number
}

export interface RhAbsence extends AuditFields {
    id: string
    restaurant_id: string
    collaborateur_id: string
    date_debut: string
    date_fin: string
    type_absence?: TypeAbsence
    motif?: string
    statut: StatutAbsence
    justificatif_id?: string
    valide_par?: string
    valide_le?: string
    commentaire_validation?: string
    // Relations
    collaborateur?: Collaborateur
}

// =============================================================================
// IA2/IA3: CHECKLISTS
// =============================================================================

export interface ChecklistModele extends AuditFields {
    id: string
    restaurant_id: string
    nom: string
    description?: string
    shift?: Shift | 'tous'
    frequence: FrequenceChecklist
    actif: boolean
    ordre: number
}

export interface ChecklistItem extends AuditFields {
    id: string
    modele_id: string
    ordre: number
    libelle: string
    type_reponse?: TypeReponse
    obligatoire: boolean
    zone?: Zone
    valeur_min?: number
    valeur_max?: number
}

export interface ChecklistExecution extends AuditFields {
    id: string
    restaurant_id: string
    modele_id: string
    date_execution: string
    shift?: Shift
    executee_par: string
    heure_debut?: string
    heure_fin?: string
    statut: StatutChecklist
    score_conformite?: number
    // Relations
    modele?: ChecklistModele
    executeur?: Collaborateur
}

export interface ChecklistReponse extends AuditFields {
    id: string
    execution_id: string
    item_id: string
    valeur?: string
    conforme?: boolean
    photo_id?: string
    commentaire?: string
    // Relations
    item?: ChecklistItem
}

// =============================================================================
// IA2: MAINTENANCE
// =============================================================================

export interface MaintenanceAnomalie extends AuditFields {
    id: string
    restaurant_id: string
    signalee_par: string
    date_signalement: string
    description: string
    zone?: Zone
    priorite: Priorite
    photo_id?: string
    statut: StatutAnomalie
    resolue_par?: string
    date_resolution?: string
    commentaire_resolution?: string
    // Relations
    signaleur?: Collaborateur
}

// =============================================================================
// IA4: HR / ONBOARDING
// =============================================================================

export interface RhOnboarding extends AuditFields {
    id: string
    collaborateur_id: string
    date_debut: string
    date_fin_prevue?: string
    manager_referent_id?: string
    statut: StatutOnboarding
    score_global?: number
    commentaire_final?: string
    // Relations
    collaborateur?: Collaborateur
    manager?: Collaborateur
}

export interface RhOnboardingEtape extends AuditFields {
    id: string
    onboarding_id: string
    semaine: number
    poste?: PosteOnboarding
    objectif?: string
    resultat?: ResultatEtape
    valide_par?: string
    valide_le?: string
    commentaire?: string
}

export interface RhEvaluation extends AuditFields {
    id: string
    restaurant_id: string
    collaborateur_id: string
    evaluateur_id: string
    date_evaluation: string
    shift?: Shift
    type_evaluation?: TypeEvaluation
    note_globale?: number
    remarques?: string
    // Relations
    collaborateur?: Collaborateur
    evaluateur?: Collaborateur
}

export interface RhEvaluationCritere extends AuditFields {
    id: string
    evaluation_id: string
    critere: string
    niveau?: NiveauCritere
    commentaire?: string
}

// =============================================================================
// OPERATIONS
// =============================================================================

export interface TransitionManager extends AuditFields {
    id: string
    restaurant_id: string
    date_transition: string
    manager_matin_id?: string
    manager_soir_id?: string
    heure_passation?: string
    stock_pain?: number
    stock_smash?: number
    stock_oignon_cara?: boolean
    stock_salade?: boolean
    plonge_ok?: boolean
    remplissage_ok?: boolean
    pauses_gerees?: boolean
    cartons_sortis?: boolean
    prep_a_faire?: string
    remarques?: string
    // Relations
    manager_matin?: Collaborateur
    manager_soir?: Collaborateur
}

// =============================================================================
// IA5: SUPPLIERS (basic)
// =============================================================================

export interface Fournisseur extends AuditFields {
    id: string
    restaurant_id: string
    nom: string
    contact_nom?: string
    telephone?: string
    email?: string
    adresse?: string
    categorie?: string
    actif: boolean
}

// =============================================================================
// IA7: PLANNING
// =============================================================================

export type StatutPlanning = 'prevu' | 'confirme' | 'annule' | 'modifie'

export interface Planning extends AuditFields {
    id: string
    restaurant_id: string
    collaborateur_id: string
    date_travail: string
    heure_debut?: string
    heure_fin?: string
    poste?: string
    shift?: Shift
    statut: StatutPlanning
    commentaire?: string
    // Relations
    collaborateur?: Collaborateur
}

// =============================================================================
// DIRECTUS SCHEMA (for SDK typing)
// =============================================================================

export interface Schema {
    restaurants: Restaurant[]
    collaborateurs: Collaborateur[]
    disponibilites: Disponibilite[]
    rh_pointages: RhPointage[]
    rh_pauses: RhPause[]
    rh_absences: RhAbsence[]
    checklist_modeles: ChecklistModele[]
    checklist_items: ChecklistItem[]
    checklist_executions: ChecklistExecution[]
    checklist_reponses: ChecklistReponse[]
    maintenance_anomalies: MaintenanceAnomalie[]
    rh_onboarding: RhOnboarding[]
    rh_onboarding_etapes: RhOnboardingEtape[]
    rh_evaluations: RhEvaluation[]
    rh_evaluation_criteres: RhEvaluationCritere[]
    transitions_manager: TransitionManager[]
    fournisseurs: Fournisseur[]
    plannings: Planning[]
}

