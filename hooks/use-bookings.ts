import { useCallback } from 'react';
import { bookingsApi, RescheduleBookingRequest } from '@/data/api/bookings.api';
import { useBookingsStore } from '@/data/store/bookings.storage';

export function useBookings() {
    const {
        bookings,
        loading,
        error,
        setBookings,
        setLoading,
        setError
    } = useBookingsStore();

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await bookingsApi.getBookings();
            setBookings(response.data.data);
        } catch (err: any) {
            const errorMessage = err.response?.data?.message || 'Error fetching bookings';
            setError(errorMessage);
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [setBookings, setLoading, setError]);

    const cancelBooking = useCallback(async (bookingId: number) => {
        const response = await bookingsApi.cancelBooking(bookingId);
        await fetchBookings();
        return response.data;
    }, [fetchBookings]);

    const rescheduleBooking = useCallback(async (bookingId: number, data: RescheduleBookingRequest) => {
        const response = await bookingsApi.rescheduleBooking(bookingId, data);
        await fetchBookings();
        return response.data;
    }, [fetchBookings]);

    return {
        bookings,
        loading,
        error,
        fetchBookings,
        cancelBooking,
        rescheduleBooking,
    };
}
