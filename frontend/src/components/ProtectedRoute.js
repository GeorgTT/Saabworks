import React from "react";
import { Navigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";

const ProtectedRoute = ({ children }) => {
    const { isLoggedIn, authChecked } = useBooking();

    if (!authChecked) {
        return null; // wait until Firebase auth state is resolved
    }

    if (!isLoggedIn) {
        // If not logged in, redirect to login page
        return <Navigate to="/logi-sisse" replace />;
    }

    // If logged in, show the protected page
    return children;
};

export default ProtectedRoute;
