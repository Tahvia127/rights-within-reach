import { createContext, useContext } from 'react'
import type { Partner } from './index'

export const PartnerContext = createContext<Partner | undefined>(undefined)

/** The current partner portal, or undefined on the main site. */
export function usePartner() {
  return useContext(PartnerContext)
}
