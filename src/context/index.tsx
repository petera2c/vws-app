import { createContext } from "react";
import type {
  OnlineUsersContextValue,
  ThemeContextValue,
  UserContextValue,
} from "../types";

const OnlineUsersContext = createContext<OnlineUsersContextValue>({
  firstOnlineUsers: [],
  setFirstOnlineUsers: () => {},
  setTotalOnlineUsers: () => {},
  totalOnlineUsers: undefined,
});

const UserContext = createContext<UserContextValue>({
  authLoading: true,
  setUserBasicInfo: () => {},
  setUserSubscription: () => {},
  user: undefined,
  userBasicInfo: {},
  userSubscription: undefined,
});

const ThemeContext = createContext<ThemeContextValue>({
  colorScheme: "dark",
  preference: "dark",
  resolvedTheme: "dark",
  setPreference: () => {},
});

export { OnlineUsersContext, ThemeContext, UserContext };
