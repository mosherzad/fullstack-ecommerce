"use client";

import { useEffect, useCallback, useRef } from "react";
import { useGoogleReady } from "@/components/providers/google-provider";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export function useGoogleAuth(onSuccess: (idToken: string) => void) {
  const isGoogleReady = useGoogleReady();

  const onSuccessRef = useRef(onSuccess);
  const isInitialized = useRef(false);
  const isPrompting = useRef(false);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    console.log("isGoogleReady:", isGoogleReady);
    console.log("window.google:", window.google);

    if (!isGoogleReady || !window.google) {
      console.log("Google initialization skipped");
      return;
    }

    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    console.log("Client ID exists:", !!clientId);

    if (!clientId) {
      console.error("Google Client ID is missing");
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        onSuccessRef.current(response.credential);
      },
    });

    isInitialized.current = true;
  }, [isGoogleReady]);

  return useCallback(() => {
    if (!isInitialized.current) {
      console.error("Google has not been initialized");
      return;
    }

    console.log("Google initialized successfully");

    window.google?.accounts.id.prompt();
  }, []);
}
