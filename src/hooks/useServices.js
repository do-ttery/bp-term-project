import { useContext } from 'react'
import { ServicesContext } from '../context/contexts.js'

export function useServices() {
  return useContext(ServicesContext)
}
