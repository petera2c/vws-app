import {
  addDoc,
  collection,
  doc,
  Timestamp,
  updateDoc,
} from "../../../db/firestore";
import { db } from "../../../config/db_init";
import { trackEvent } from "../../../analytics";
import { chatHref } from "../../../util";
import type { NavigateFunction } from "react-router-dom";
import type { Conversation, UserBasicInfo } from "../../../types";

export const saveGroup = async (
  chatNameString: string,
  existingUsers: UserBasicInfo[],
  groupChatEditting: Conversation | undefined,
  navigate: NavigateFunction,
  userID: string,
  users: UserBasicInfo[]
) => {
  const sortedMemberIDs = [
    ...users.map((user) => user.id),
    ...existingUsers.map((user) => user.id),
  ].sort();

  let conversationDoc: { id: string } | undefined;

  if (groupChatEditting) {
    await updateDoc(doc(db, "conversations", groupChatEditting.id), {
      chat_name: chatNameString,
      members: sortedMemberIDs,
    });
  } else {
    let tempHasSeenObject: Record<string, boolean> = {};
    for (let index in sortedMemberIDs) {
      const memberID = sortedMemberIDs[index];
      if (memberID) tempHasSeenObject[memberID] = false;
    }

    conversationDoc = await addDoc(collection(db, "conversations"), {
      chat_name: chatNameString,
      group_owner: userID,
      is_group: true,
      last_updated: Timestamp.now().toMillis(),
      members: sortedMemberIDs,
      server_timestamp: Timestamp.now().toMillis(),
      ...tempHasSeenObject,
    });
    trackEvent("create_group_chat");
  }

  if (!groupChatEditting && conversationDoc) navigate(chatHref(conversationDoc.id));
};
