import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: {
          type: "string",
          required: true,
        },
        division: {
          type: "string",
          required: true,
        },
        district: {
          type: "string",
          required: true,
        },
        upazila: {
          type: "string",
          required: true,
        },
        role: {
          type: "string",
          required: false,
          input: false,
        },
        status: {
          type: "string",
          required: false,
          input: false,
        },
      },
    }),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

export type Session = typeof authClient.$Infer.Session;
