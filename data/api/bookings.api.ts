import { Booking } from "@/contracts/models/booking.interface";
import { MetaCollection, MetaPaginationLinks } from "@/contracts/models/user.interface";
import { axiosInstance } from "./axios.instance";

export interface BookingsResponse {
    meta: MetaCollection;
    links: MetaPaginationLinks;
    data: Booking[];
}

export interface CancelBookingResponse {
    message: string;
    data: Booking;
}

export interface RescheduleBookingRequest {
    /** YYYY-MM-DD */
    date: string;
    /** HH:mm (24hs). El backend calcula el end_time. */
    startTime: string;
}

export interface RescheduleBookingResponse {
    message: string;
    data: Booking;
}

export const bookingsApi = {
    getBookings: () => axiosInstance.get<BookingsResponse>('/api/v1/bookings/client'),
    cancelBooking: (bookingId: number) =>
        axiosInstance.post<CancelBookingResponse>(`/api/v1/bookings/${bookingId}/cancel`),
    rescheduleBooking: (bookingId: number, data: RescheduleBookingRequest) =>
        axiosInstance.post<RescheduleBookingResponse>(`/api/v1/bookings/${bookingId}/reschedule`, {
            date: data.date,
            start_time: data.startTime,
        }),
}
