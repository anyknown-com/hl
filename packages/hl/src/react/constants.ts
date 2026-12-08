import { createContext } from "react"
import type { HlStore } from "./types"

export const HlContext = createContext<HlStore | null>(null)
