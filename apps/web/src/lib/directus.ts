// Directus SDK Client
// http://localhost:8055

import { createDirectus, rest } from '@directus/sdk'
import type { Schema } from '@/types'

const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055'

// Public client for all operations
export const directus = createDirectus<Schema>(directusUrl).with(rest())

// Re-export SDK functions for convenience
export {
    readItems,
    readItem,
    createItem,
    updateItem,
    deleteItem
} from '@directus/sdk'
