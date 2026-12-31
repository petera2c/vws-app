import { useEffect, useState } from "react";

import { getUserBasicInfo, useIsMounted } from "../util";
import type { UserBasicInfo } from "../types";

export const useAuthor = (userID?: string, author?: UserBasicInfo) => {
  const isMounted = useIsMounted();
  const [userBasicInfo, setUserBasicInfo] = useState<UserBasicInfo>(
    author || {}
  );

  useEffect(() => {
    if (author) {
      if (isMounted()) setUserBasicInfo(author);
      return;
    }
    if (userID) {
      getUserBasicInfo((nextAuthor) => {
        if (isMounted()) setUserBasicInfo(nextAuthor);
      }, userID);
      return;
    }
    if (isMounted()) setUserBasicInfo({ displayName: "Anonymous" });
  }, [author, isMounted, userID]);

  return userBasicInfo;
};
