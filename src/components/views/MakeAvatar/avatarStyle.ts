import type { Avatar } from "../../../types";

export const isBuddyAvatar = (avatar?: Avatar) => {
  if (!avatar) return false;
  if (avatar.style === "buddy") return true;
  if (avatar.style === "avataaars") return false;
  return Boolean(avatar.shape || avatar.bodyColor || avatar.eyes || avatar.top);
};
