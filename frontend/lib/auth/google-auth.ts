import { clientFetch } from "../api/client";

type GoogleAuthOptions = {
  idToken: string;
  onSuccess: () => void;
  onError: (message: string) => void;
};
export const handleGoogleSuccess = async ({
  idToken,
  onSuccess,
  onError,
}: GoogleAuthOptions) => {
  try {
    await clientFetch("/api/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });
    onSuccess();
  } catch (error) {
    onError(error instanceof Error ? error.message : "Something went wrong");
  }
};
