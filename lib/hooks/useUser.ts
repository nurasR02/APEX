import { useUser as useClerkUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";

export function useUser() {
  const { user, isLoaded } = useClerkUser();
  const createUserIfNotExists = useMutation(api.users.createUserIfNotExists);
  const recordVisit = useMutation(api.users.recordVisit);

  useEffect(() => {
    if (isLoaded && user) {
      // Create user record in Convex if it doesn't exist
      createUserIfNotExists({
        username: user.username || user.firstName || user.emailAddresses[0]?.emailAddress,
      })
        .then(() => recordVisit({}))
        .catch(console.error);
    }
  }, [isLoaded, user, createUserIfNotExists, recordVisit]);

  return {
    user,
    isLoaded,
    userId: user?.id,
  };
}
