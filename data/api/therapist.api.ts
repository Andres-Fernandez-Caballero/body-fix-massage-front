import { Platform } from "react-native"
import { axiosInstance } from "./axios.instance"
import { TherapistBooking, TherapistBookingState, TherapistMe } from "@/contracts/models/therapist.interface"

export interface TherapistBookingsQuery {
    state?: TherapistBookingState | null
    search?: string
    /** YYYY-MM-DD */
    from?: string
    to?: string
}

/** App del masajista: las mismas acciones que el portal /app. */
export const therapistApi = {
    me: () => axiosInstance.get<{ data: TherapistMe }>("/api/v1/therapist/me"),

    bookings: (query: TherapistBookingsQuery = {}) =>
        axiosInstance.get<{ data: TherapistBooking[] }>("/api/v1/therapist/bookings", {
            params: {
                state: query.state || undefined,
                search: query.search?.trim() || undefined,
                from: query.from,
                to: query.to,
            },
        }),

    complete: (id: number) =>
        axiosInstance.post<{ message: string; data: TherapistBooking }>(`/api/v1/therapist/bookings/${id}/complete`),

    cancel: (id: number, reason: string) =>
        axiosInstance.post<{ message: string; data: TherapistBooking }>(`/api/v1/therapist/bookings/${id}/cancel`, { reason: reason.trim() }),

    changePassword: (current: string, password: string, confirmation: string) =>
        axiosInstance.post<{ message: string }>("/api/v1/therapist/password", {
            current_password: current,
            password,
            password_confirmation: confirmation,
        }),

    uploadPhoto: (uri: string, mimeType: string, webFile?: File) => {
        const formData = new FormData()
        const filename = uri.split("/").pop() ?? "foto.jpg"
        if (Platform.OS === "web") {
            if (webFile) formData.append("photo", webFile, webFile.name || filename)
            return axiosInstance.post<{ message: string; data: { fotoUrl: string } }>("/api/v1/therapist/photo", formData, {
                headers: { "Content-Type": undefined },
            })
        }
        ;(formData as any).append("photo", { uri, name: filename, type: mimeType } as any)
        return axiosInstance.post<{ message: string; data: { fotoUrl: string } }>("/api/v1/therapist/photo", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        })
    },
}

/** Mensaje del backend (validación o error) para mostrar al masajista. */
export function therapistApiMessage(error: any, fallback: string): string {
    const data = error?.response?.data
    const fieldError = data?.errors ? (Object.values(data.errors).flat()[0] as string | undefined) : undefined
    return fieldError ?? data?.message ?? fallback
}
