import React, { createContext, useContext, useState, useMemo } from "react";

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const value = useMemo(
    () => ({ isLoggedIn, setIsLoggedIn, authChecked, setAuthChecked }),
    [isLoggedIn, authChecked]
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
