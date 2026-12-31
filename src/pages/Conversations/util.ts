import {
  addDoc,
  arrayRemove,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
} from "../../db/firestore";
import {
  get,
  onValue,
  ref,
  serverTimestamp,
  set,
  update,
} from "../../db/database";
import { db, db2 } from "../../config/db_init";

import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import {
  getEndAtValueTimestamp,
  getEndAtValueTimestampFirst,
  readSearchParam,
  selectPlaceholder,
} from "../../util";
import type { NavigateFunction } from "react-router-dom";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import type { ChatMessage, Conversation, IsMounted } from "../../types";

export const CONVERSATIONS_PAGE_SIZE = 15;

export const conversationListener = (
  currentConversation: Conversation,
  isMounted: boolean | IsMounted,
  setConversations: Dispatch<SetStateAction<Conversation[] | undefined>>
) => {
  if (!currentConversation.id) return () => {};
  const unsubscribe = onSnapshot(
    doc(db, "conversations", currentConversation.id),
    (doc) => {
      const updatedConversation = { id: doc.id, ...doc.data() };

      if (isMounted)
        setConversations((oldConversations) => {
          if (!oldConversations) return oldConversations;
          const indexOfUpdatedConversation = oldConversations.findIndex(
            (conversation) => conversation.id === updatedConversation.id
          );

          if (oldConversations[indexOfUpdatedConversation]) {
            oldConversations[indexOfUpdatedConversation] = {
              ...oldConversations[indexOfUpdatedConversation],
              ...updatedConversation,
            };
          }

          oldConversations.sort((a, b) =>
            (a.last_updated || 0) < (b.last_updated || 0) ? 1 : -1
          );

          return [...oldConversations];
        });
    }
  );

  return unsubscribe;
};

export const deleteConversation = async (
  conversationID: string,
  navigate: NavigateFunction,
  setActiveConversation: Dispatch<SetStateAction<Conversation | false | undefined>>,
  setConversations: Dispatch<SetStateAction<Conversation[] | undefined>>,
  userID: string
) => {
  setConversations((oldConversations) => {
    if (!oldConversations) return oldConversations;
    const deleteIndex = oldConversations.findIndex(
      (conversation) => conversation.id === conversationID
    );
    oldConversations.splice(deleteIndex, 1);
    return [...oldConversations];
  });

  await updateDoc(doc(db, "conversations", conversationID), {
    [userID]: deleteField(),
    members: arrayRemove(userID),
  });

  setActiveConversation(false);
  navigate("/chat");

  trackEvent("delete_conversation");
  message.success("Success!");
};

export const deleteMessage = async (
  conversationID: string,
  messageID: string,
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>
) => {
  setMessages((messages) => {
    messages.splice(
      messages.findIndex((message) => message.id === messageID),
      1
    );
    return [...messages];
  });
  await deleteDoc(
    doc(db, "conversation_extra_data", conversationID, "messages", messageID)
  );
  trackEvent("delete_message");
  message.success("Message deleted!");
};

export const reportMessage = async (
  conversationID: string,
  messageID: string,
  option: number,
  userID: string
) => {
  await setDoc(doc(db, "message_reports", messageID + "|||" + userID), {
    conversationID,
    messageID,
    option,
    userID,
  });

  trackEvent("report_message");
  message.success("Report successful");
};

export const getConversationPartnerUserID = (
  members: string[] | undefined,
  userID?: string
) => {
  if (members && members.length === 2)
    for (let index in members) {
      if (members[index] !== userID) return members[index];
    }
  return false;
};

export const getIsChatMuted = (
  conversationID: string,
  isMounted: IsMounted,
  setIsMuted: Dispatch<SetStateAction<boolean | undefined>>,
  userID: string
) => {
  get(ref(db2, "muted/" + conversationID + "/" + userID)).then((doc) => {
    const value = doc.val();
    if (isMounted()) setIsMuted(typeof value === "boolean" ? value : undefined);
  });
};

export const isUserTypingListener = (
  conversationID: string,
  isMounted: IsMounted,
  isUserTypingTimeout: MutableRefObject<ReturnType<typeof setTimeout> | undefined>,
  partnerID: string | false | undefined,
  scrollToBottom: () => void,
  setNumberOfUsersTyping: Dispatch<SetStateAction<string[]>>,
  setShowPartnerIsTyping: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  if (partnerID) {
    const dbRef = ref(db2, "is_typing/" + conversationID);

    return onValue(dbRef, (snapshot) => {
      if (isMounted()) {
        const typingState = snapshot.val();
        let typingAt: unknown;
        if (typingState && typeof typingState === "object")
          typingAt = Object.entries(typingState).find(
            ([key]) => key === partnerID
          )?.[1];
        if (typeof typingAt === "number" && isTimestampWithinSeconds(typingAt)) {
          setShowPartnerIsTyping(true);
          setTimeout(scrollToBottom, 800);

          if (isUserTypingTimeout.current) {
            clearTimeout(isUserTypingTimeout.current);
          }
          isUserTypingTimeout.current = setTimeout(() => {
            setShowPartnerIsTyping(false);
          }, 3000);
        } else {
          setShowPartnerIsTyping(false);
        }
      }
    });
  } else {
    const dbRef = ref(db2, "is_typing/" + conversationID);

    return onValue(dbRef, (snapshot) => {
      if (isMounted()) {
        const test = snapshot.val();
        if (!test || typeof test !== "object") return;
        for (let index in test) {
          if (index === userID) continue;
          const typingAt = Object.entries(test).find(([key]) => key === index)?.[1];
          if (typeof typingAt === "number" && isTimestampWithinSeconds(typingAt)) {
            setNumberOfUsersTyping((currentArray) => {
              if (currentArray.findIndex((userID) => userID === index) !== -1)
                return currentArray;
              else {
                currentArray.push(index);
                return [...currentArray];
              }
            });
            setTimeout(scrollToBottom, 400);

            if (isUserTypingTimeout.current) {
              clearTimeout(isUserTypingTimeout.current);
            }
            isUserTypingTimeout.current = setTimeout(() => {
              setNumberOfUsersTyping((currentArray) => {
                currentArray.splice(
                  currentArray.findIndex((userID) => userID === index),
                  1
                );
                return [...currentArray];
              });
            }, 3000);
          }
        }
      }
    });
  }
};

export const isTimestampWithinSeconds = (timestamp: number) => {
  return Timestamp.now().toMillis() - timestamp < 4000;
};

export const messageListener = (
  conversationID: string,
  isMounted: IsMounted,
  scrollToBottom: () => void,
  setMessages: Dispatch<SetStateAction<ChatMessage[] | undefined>>,
  first = true
) => {
  const unsubscribe = onSnapshot(
    query(
      collection(db, "conversation_extra_data", conversationID, "messages"),
      orderBy("server_timestamp", "desc"),
      limit(1)
    ),
    (querySnapshot) => {
      if (first) first = false;
      if (querySnapshot.docs && querySnapshot.docs[0]) {
        if (
          querySnapshot.docChanges()[0]?.type === "added" ||
          querySnapshot.docChanges()[0]?.type === "removed"
        ) {
          if (isMounted()) {
            const nextMessage = {
              id: querySnapshot.docs[0].id,
              ...querySnapshot.docs[0].data(),
              doc: querySnapshot.docs[0],
            };
            setMessages((oldMessages) => {
              if (!oldMessages) return oldMessages;
              if (oldMessages.some((message) => message.id === nextMessage.id))
                return oldMessages;
              return [...oldMessages, nextMessage];
            });
          }
          setTimeout(() => {
            scrollToBottom();
          }, 200);
        }
      }
    }
  );

  return unsubscribe;
};

export const getConversations = async (
  conversations: Conversation[] | undefined,
  isMounted: IsMounted,
  setConversations: (conversations: Conversation[]) => void,
  userID: string
) => {
  let startAt = getEndAtValueTimestamp(conversations);
  let newConversations: Conversation[] = [];
  let fetchedFullPage = true;

  while (newConversations.length < CONVERSATIONS_PAGE_SIZE && fetchedFullPage) {
    const conversationsQuerySnapshot = await getDocs(
      query(
        collection(db, "conversations"),
        where("members", "array-contains", userID),
        orderBy("last_updated", "desc"),
        startAfter(startAt),
        limit(CONVERSATIONS_PAGE_SIZE)
      )
    );

    fetchedFullPage =
      conversationsQuerySnapshot.docs.length >= CONVERSATIONS_PAGE_SIZE;

    conversationsQuerySnapshot.docs.forEach((item, i) => {
      startAt = conversationsQuerySnapshot.docs[i];
      if (item.data().is_group) return;
      if (newConversations.length >= CONVERSATIONS_PAGE_SIZE) return;
      newConversations.push({
        id: item.id,
        ...item.data(),
        doc: conversationsQuerySnapshot.docs[i],
      });
    });

    if (conversationsQuerySnapshot.docs.length === 0) fetchedFullPage = false;
  }

  if (isMounted()) setConversations(newConversations);
};

export const getMessages = async (
  conversationID: string,
  isMounted: IsMounted,
  messages: ChatMessage[] | undefined,
  scrollToBottom: () => void,
  setCanLoadMore: Dispatch<SetStateAction<boolean>>,
  setMessages: Dispatch<SetStateAction<ChatMessage[] | undefined>>,
  first = true
) => {
  let startAt = getEndAtValueTimestampFirst(messages);
  if (first) startAt = getEndAtValueTimestampFirst([]);

  const snapshot = await getDocs(
    query(
      collection(db, "conversation_extra_data", conversationID, "messages"),
      orderBy("server_timestamp", "desc"),
      startAfter(startAt),
      limit(10)
    )
  );

  if (!isMounted()) return;

  if (snapshot.docs && snapshot.docs.length > 0) {
    let newMessages: ChatMessage[] = [];
    snapshot.docs.forEach((doc) => {
      newMessages.unshift({ id: doc.id, doc, ...doc.data() });
    });

    if (newMessages.length < 10) setCanLoadMore(false);
    else setCanLoadMore(true);
    if (first) {
      setMessages(newMessages);
      setTimeout(() => {
        scrollToBottom();
      }, 200);
    } else {
      setMessages((oldMessages) => {
        if (oldMessages) return [...newMessages, ...oldMessages];
        else return newMessages;
      });
    }
  } else {
    setCanLoadMore(false);
    if (first) setMessages([]);
  }
};

export const mostRecentConversationListener = (
  isMounted: IsMounted,
  setConversations: Dispatch<SetStateAction<Conversation[] | undefined>>,
  userID: string,
  first = true
) => {
  const unsubscribe = onSnapshot(
    query(
      collection(db, "conversations"),
      where("members", "array-contains", userID),
      where("last_updated", ">=", Timestamp.now().toMillis()),
      orderBy("last_updated", "desc"),
      limit(1)
    ),
    (querySnapshot) => {
      const conversationDoc = querySnapshot.docs[0];

      if (first) {
        first = false;
      } else if (conversationDoc && isMounted() && !conversationDoc.data().is_group) {
        setConversations((oldConversations) => {
          if (!oldConversations) return oldConversations;
          const isConversationAlreadyListening = oldConversations.some(
            (obj) => obj.id === conversationDoc.id
          );

          if (!isConversationAlreadyListening)
            return [
              ...oldConversations,
              {
                doc: conversationDoc,
                id: conversationDoc.id,
                ...conversationDoc.data(),
              },
            ];
          else return oldConversations;
        });
      }
    }
  );

  return unsubscribe;
};

export const muteChat = async (
  conversationID: string,
  userID: string,
  value: boolean | null
) => {
  set(ref(db2, "muted/" + conversationID + "/" + userID), value);
  if (value) trackEvent("mute_chat");
  else trackEvent("unmute_chat");
};

export const readConversation = async (
  conversation: Conversation,
  userID: string
) => {
  await updateDoc(doc(db, "conversations", conversation.id), {
    [userID]: true,
    go_to_inbox: false,
  });
};

export const sendMessage = async (
  conversationID: string,
  message: string,
  userID: string
) => {
  await addDoc(
    collection(db, "conversation_extra_data", conversationID, "messages"),
    {
      body: message,
      server_timestamp: Timestamp.now().toMillis(),
      userID,
    }
  );
  trackEvent("send_message");
};

export const setConversationIsTyping = (
  conversationID: string | undefined,
  finishedTyping: boolean,
  userID: string | undefined
) => {
  if (conversationID && userID)
    update(ref(db2, "is_typing/" + conversationID), {
      [userID]: finishedTyping ? false : serverTimestamp(),
    });
};

export const setInitialConversationsAndActiveConversation = async (
  isMounted: IsMounted,
  newConversations: Conversation[],
  openFirstChat: boolean,
  setActiveConversation: Dispatch<SetStateAction<Conversation | false | undefined>>,
  setCanLoadMore: Dispatch<SetStateAction<boolean>>,
  setConversations: Dispatch<SetStateAction<Conversation[] | undefined>>
) => {
  if (!isMounted()) return;

  const search = readSearchParam(window.location.search, "id");
  const directConversations = newConversations.filter(
    (conversation) => !conversation.is_group
  );

  if (isMounted())
    setCanLoadMore(newConversations.length >= CONVERSATIONS_PAGE_SIZE);

  if (search) {
    const foundConversation = directConversations.find(
      (conversation) => conversation.id === search
    );

    if (foundConversation) setActiveConversation(foundConversation);
    else {
      try {
        const conversationDoc = await getDoc(
          doc(db, "conversations", search)
        );

        if (conversationDoc.exists() && !conversationDoc.data().is_group)
          setActiveConversation({
            id: conversationDoc.id,
            doc: conversationDoc,
            ...conversationDoc.data(),
          });
        else setActiveConversation(false);
      } catch (e) {
        console.log(e);
      }
    }
  } else if (openFirstChat && directConversations.length > 0) {
    setActiveConversation(directConversations[0]);
  } else setActiveConversation(false);

  if (isMounted()) setConversations(directConversations);
};

export const selectChatPlaceholder = () => {
  const chatPlaceholdersArray = [
    "Type a helpful message here...",
    "Say something kind",
    "How can you support them?",
    "Start with hello",
  ];

  return selectPlaceholder(chatPlaceholdersArray);
};
