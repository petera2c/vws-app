import type { User } from "./auth";
import type { QueryDocumentSnapshot } from "./db/firestore";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
export type Avatar = {
  accessoriesType?: string;
  clotheType?: string;
  eyeType?: string;
  eyebrowType?: string;
  facialHairType?: string;
  hairColor?: string;
  mouthType?: string;
  skinColor?: string;
  topType?: string;
};

export type UserBasicInfo = {
  avatar?: Avatar;
  bio?: string;
  birth_date?: number;
  created_comment_supports_counter?: number;
  created_comments_counter?: number;
  created_quote_supports_counter?: number;
  created_quotes_counter?: number;
  created_vent_supports_counter?: number;
  created_vents_counter?: number;
  default_profile_section?: string;
  displayName?: string;
  education?: string | number;
  gender?: string;
  id?: string;
  is_admin?: boolean;
  karma?: number;
  kids?: string | number;
  objectID?: string;
  partying?: string | number;
  politicalBeliefs?: string;
  politics?: string | number;
  pronouns?: string;
  quote_contests_won_counter?: number;
  received_comment_supports_counter?: number;
  received_quote_supports_counter?: number;
  received_vent_supports_counter?: number;
  religion?: string | number;
  server_timestamp?: number;
  userID?: string;
};

export type PaginatedItem = {
  doc?: QueryDocumentSnapshot;
  id?: string;
  useToPaginate?: boolean;
};

export type Vent = PaginatedItem & {
  comment_counter?: number;
  description?: string;
  is_anonymous?: boolean;
  is_birthday_post?: boolean;
  is_mine?: boolean;
  last_updated?: number;
  like_counter?: number;
  new_tags?: string[];
  server_timestamp?: number;
  title?: string;
  userID?: string;
};

export type Comment = PaginatedItem & {
  comment?: string;
  is_anonymous?: boolean;
  is_mine?: boolean;
  last_updated?: number;
  like_counter?: number;
  server_timestamp?: number;
  text?: string;
  userID?: string;
  ventID?: string;
};

export type Question = PaginatedItem & {
  answer?: string;
  answered?: boolean;
  answered_timestamp?: number;
  is_anonymous?: boolean;
  is_mine?: boolean;
  profileUserID?: string;
  question?: string;
  server_timestamp?: number;
  userID?: string;
};

export type Conversation = PaginatedItem & {
  chat_name?: string;
  go_to_inbox?: boolean;
  group_owner?: string;
  is_group?: boolean;
  last_message?: string;
  last_updated?: number;
  members?: string[];
  name?: string;
  server_timestamp?: number;
  [userID: string]: unknown;
};

export type ChatMessage = PaginatedItem & {
  body?: string;
  is_notice?: boolean;
  server_timestamp?: number;
  userID?: string;
};

export type Quote = PaginatedItem & {
  displayName?: string;
  formatted_date?: string;
  is_anonymous?: boolean;
  is_featured?: boolean;
  is_mine?: boolean;
  like_counter?: number;
  quote?: string;
  server_timestamp?: number;
  userID?: string;
  value?: string;
};

export type Notification = PaginatedItem & {
  hasSeen?: boolean;
  link?: string;
  message?: string;
  server_timestamp?: number;
  userID?: string;
};

export type Reward = PaginatedItem & {
  karma_gained?: number;
  server_timestamp?: number;
  title?: string;
  userID?: string;
};

export type VentTag = PaginatedItem & {
  display?: string;
  objectID?: string;
  uses?: number;
};

export type OnlineUser = {
  lastOnline?: number;
  userID?: string;
};

export type UserStatus = {
  index?: number;
  last_online?: number;
  state?: string;
};

export type StarterModalState = boolean | string;

export type IsMounted = () => boolean;

export type IsMountedRef = MutableRefObject<boolean>;

export type UserContextValue = {
  anonymous: boolean;
  authLoading: boolean;
  setAnonymous: Dispatch<SetStateAction<boolean>>;
  setUserBasicInfo: Dispatch<SetStateAction<UserBasicInfo>>;
  setUserSubscription: Dispatch<SetStateAction<boolean | undefined>>;
  user: User | undefined;
  userBasicInfo: UserBasicInfo;
  userSubscription: boolean | undefined;
};

export type OnlineUsersContextValue = {
  firstOnlineUsers: UserBasicInfo[];
  setFirstOnlineUsers: Dispatch<SetStateAction<UserBasicInfo[]>>;
  setTotalOnlineUsers: Dispatch<SetStateAction<number | undefined>>;
  totalOnlineUsers: number | undefined;
};

export type ThemeContextValue = {
  colorScheme: "light" | "dark";
  preference: "system" | "light" | "dark";
  resolvedTheme: "light" | "dark";
  setPreference: (preference: "system" | "light" | "dark") => void;
};
