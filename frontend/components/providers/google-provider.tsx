"use client";

import Script from "next/script";
import { createContext, useContext, useState } from "react";

const GoogleReadyContext = createContext(false);

export function useGoogleReady() {
  return useContext(GoogleReadyContext);
}

export default function GoogleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isReady, setIsReady] = useState(false);

  return (
    <GoogleReadyContext.Provider value={isReady}>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => {
          console.log("Google Script is ready");
          setIsReady(true);
        }}
      />

      {children}
    </GoogleReadyContext.Provider>
  );
}
