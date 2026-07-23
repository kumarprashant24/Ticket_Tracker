import { createContext, useContext, type ReactNode } from 'react';

/** Default acting user (Agent One from seed). */
export const DEFAULT_USER_ID = 2;

type CurrentUserContextValue = {
  userId: number;
};

const CurrentUserContext = createContext<CurrentUserContextValue>({ userId: DEFAULT_USER_ID });

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  return (
    <CurrentUserContext.Provider value={{ userId: DEFAULT_USER_ID }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(CurrentUserContext);
}
