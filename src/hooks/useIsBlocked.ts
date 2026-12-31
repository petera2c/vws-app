import { useEffect, useState } from "react";

import { hasUserBlockedUser, useIsMounted } from "../util";

export const useIsBlocked = (userID?: string, otherUserID?: string) => {
  const isMounted = useIsMounted();
  const [isContentBlocked, setIsContentBlocked] = useState<boolean>();

  useEffect(() => {
    if (userID && otherUserID) {
      hasUserBlockedUser(isMounted, userID, otherUserID, setIsContentBlocked);
      return;
    }
    if (isMounted()) setIsContentBlocked(false);
  }, [isMounted, otherUserID, userID]);

  return isContentBlocked;
};
