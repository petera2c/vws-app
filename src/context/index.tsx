import { createContext } from "react";
import type { OnlineUsersContextValue, UserContextValue } from "../types";

const OnlineUsersContext = createContext<OnlineUsersContextValue>({
  firstOnlineUsers: [],
  setFirstOnlineUsers: () => {},
  setTotalOnlineUsers: () => {},
  totalOnlineUsers: undefined,
});

const UserContext = createContext<UserContextValue>({
  setUserBasicInfo: () => {},
  setUserSubscription: () => {},
  user: undefined,
  userBasicInfo: {},
  userSubscription: undefined,
});

export { OnlineUsersContext, UserContext };
