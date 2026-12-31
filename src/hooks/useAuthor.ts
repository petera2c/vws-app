import { useEffect, useState } from "react";

import { getUserBasicInfo, useIsMounted } from "../util";
import type { UserBasicInfo } from "../types";

const anonymousAuthor: UserBasicInfo = { displayName: "Anonymous" };

export const useAuthor = (userID?: string, author?: UserBasicInfo) => {
  const isMounted = useIsMounted();
  const [userBasicInfo, setUserBasicInfo] = useState<UserBasicInfo>(
    author || anonymousAuthor
  );

  useEffect(() => {
    if (author) return;
    if (userID) {
      getUserBasicInfo((nextAuthor) => {
        if (isMounted()) setUserBasicInfo(nextAuthor);
      }, userID);
      return;
    }
    if (isMounted()) setUserBasicInfo(anonymousAuthor);
  }, [author, isMounted, userID]);

  if (author) return author;
  return userBasicInfo;
};
