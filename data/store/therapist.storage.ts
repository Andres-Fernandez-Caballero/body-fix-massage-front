import { create } from "zustand"
import { TherapistMe } from "@/contracts/models/therapist.interface"
import { therapistApi } from "@/data/api/therapist.api"

interface TherapistState {
    me: TherapistMe | null
    loading: boolean
    error: string | null
    /** Vuelve a pedir el perfil (p. ej. después de cambiar la contraseña temporal o la foto). */
    refresh: () => Promise<void>
    clear: () => void
}

export const useTherapistStore = create<TherapistState>((set) => ({
    me: null,
    loading: false,
    error: null,
    refresh: async () => {
        set({ loading: true, error: null })
        try {
            const res = await therapistApi.me()
            set({ me: res.data.data, loading: false })
        } catch (e: any) {
            set({ loading: false, error: e?.response?.data?.message ?? "No se pudo cargar tu perfil." })
        }
    },
    clear: () => set({ me: null, error: null }),
}))
