import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { off } from "../../../db/database";
import loadable from "@loadable/component";
import { Divider, message } from "antd";

import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";
import KarmaBadge from "../../views/KarmaBadge";

import { UserContext } from "../../../context";
import type { Dispatch, SetStateAction } from "react";
import type { UserBasicInfo } from "../../../types";

import { getIsUserOnline, getUserBasicInfo, useIsMounted } from "../../../util";
import { searchUsers } from "../../../pages/Search/util";
import { saveGroup } from "./util";
const MakeAvatar = loadable(() => import("../../views/MakeAvatar"));

const GROUP_MAX = 5;

function GroupChatCreateModal({
  close,
  groupChatEditting,
}: {
  close: () => void;
  groupChatEditting?: {
    chat_name?: string;
    group_owner?: string;
    id?: string;
    members?: string[];
  };
}) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const { userBasicInfo } = useContext(UserContext);

  const [chatNameString, setChatNameString] = useState(
    groupChatEditting && groupChatEditting.chat_name
      ? groupChatEditting.chat_name
      : ""
  );
  const [existingUsers, setExistingUsers] = useState<UserBasicInfo[]>([]);
  const [users, setUsers] = useState<UserBasicInfo[]>(
    groupChatEditting ? [] : [userBasicInfo]
  );
  const [hits, setHits] = useState<UserBasicInfo[]>([]);
  const [userSearchString, setUserSearchString] = useState("");

  useEffect(() => {
    setExistingUsers([]);

    if (groupChatEditting && groupChatEditting.members) {
      for (let index in groupChatEditting.members) {
        getUserBasicInfo((userBasicInfo) => {
          if (isMounted())
            setExistingUsers((existingUsers) => {
              existingUsers.push(userBasicInfo);
              return [...existingUsers];
            });
        }, groupChatEditting.members[index]);
      }
    }
  }, [groupChatEditting, isMounted]);

  const isNewGroupChatOrOwner =
    !groupChatEditting ||
    (groupChatEditting && groupChatEditting.group_owner === userBasicInfo.id);

  return (
    <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s] cursor-default">
      <Container className="fixed z-[1] max-h-[80vh] overflow-hidden relative min-w-[280px] w-[50vw] max-w-[1000px] flex-col bg-surface rounded">
        <Container className="w-full justify-center bg-surface-muted py-4">
          <h4 className="text-secondary text-center">
            {groupChatEditting
              ? groupChatEditting.chat_name
              : "Create New Group Chat"}
          </h4>
        </Container>
        <Container className="flex-col flex-1 overflow-auto py-4 px-8">
          {existingUsers && existingUsers.length > 0 && (
            <Container className="flex-col gap-4">
              <h4>Users In Chat</h4>
              {existingUsers.map((user) => {
                return (
                  <DisplayExistingUser
                    groupChatEditting={groupChatEditting}
                    key={user.id}
                    setExistingUsers={setExistingUsers}
                    user={user}
                    userBasicInfo={userBasicInfo}
                  />
                );
              })}
            </Container>
          )}

          {groupChatEditting &&
            groupChatEditting.group_owner === userBasicInfo.id && <Divider />}

          {isNewGroupChatOrOwner && (
            <Container className="flex-col gap-4">
              <h4>Change Chat Name or Add Users</h4>
              <input
                className="text-[22px] rounded p-2"
                onChange={(e) => {
                  setChatNameString(e.target.value);
                }}
                placeholder="Chat Name"
                value={chatNameString}
              />
              <input
                className="text-[22px] rounded p-2"
                onChange={(e) => {
                  setUserSearchString(e.target.value);
                  searchUsers(e.target.value, setHits);
                }}
                placeholder="Search for people to add by name or their ID"
                value={userSearchString}
              />
              {hits.length > 0 && (
                <Container className="flex-col gap-4">
                  <h4>Search Results</h4>
                  <Container className="flex shrink-0 flex-wrap gap-2">
                    {hits.map((hit) => {
                      if (
                        users.find((user) => user.id === hit.objectID) ||
                        existingUsers.find((user) => user.id === hit.objectID)
                      ) {
                        return (
                          <div
                            key={hit.objectID + "s"}
                            style={{ display: "none" }}
                          />
                        );
                      } else
                        return (
                          <HitDisplay
                            existingUsers={existingUsers}
                            hit={hit}
                            key={hit.objectID}
                            setUsers={setUsers}
                          />
                        );
                    })}
                  </Container>
                </Container>
              )}
              {users.length > 0 && (
                <Container className="flex-col gap-4">
                  <h4>Selected People</h4>
                  <Container
                    className="items-start flex shrink-0 flex-wrap gap-2"
                    style={{ maxHeight: "100px" }}
                  >
                    {users.map((user) => {
                      return (
                        <button
                          className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent rounded gap-2 p-2"
                          key={user.id}
                          onClick={() => {
                            if (user.id === userBasicInfo.id) {
                              return message.error(
                                "You can not remove yourself."
                              );
                            }

                            setUsers((users: UserBasicInfo[]) => {
                              users.splice(
                                users.findIndex(
                                  (user2) => user2.id === user.id
                                ),
                                1
                              );
                              return [...users];
                            });
                          }}
                        >
                          <Container className="gap-1">
                            <MakeAvatar
                              displayName={user.displayName}
                              size="small"
                              userBasicInfo={user}
                            />
                            <Container className="items-center justify-center flex-1 overflow-hidden !text-inherit">
                              <h5 className="!text-inherit truncate font-normal text-secondary">
                                {user.displayName}
                              </h5>
                            </Container>
                          </Container>
                          <KarmaBadge
                            noOnClick={true}
                            noTooltip={true}
                            userBasicInfo={user}
                          />
                          <FontAwesomeIcon icon={faXmark} />
                        </button>
                      );
                    })}
                  </Container>
                </Container>
              )}
            </Container>
          )}
        </Container>
        {isNewGroupChatOrOwner && (
          <Container className="items-center justify-center border-t border-line [&.active]:border-accent p-4">
            <button
              className="text-secondary fill-secondary border border-line [&.active]:border-accent py-2 px-8 mx-1 rounded"
              onClick={() => close()}
            >
              Cancel
            </button>
            <button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent py-2 px-8 mx-1 rounded"
              onClick={() => {
                saveGroup(
                  chatNameString,
                  existingUsers,
                  groupChatEditting,
                  navigate,
                  userBasicInfo.id,
                  users
                );
                close();
              }}
            >
              Save
            </button>
          </Container>
        )}
      </Container>
      <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" onClick={close} />
    </Container>
  );
}

function HitDisplay({
  existingUsers,
  hit,
  setUsers,
}: {
  existingUsers: UserBasicInfo[];
  hit: UserBasicInfo;
  setUsers: Dispatch<SetStateAction<UserBasicInfo[]>>;
}) {
  const isMounted = useIsMounted();
  const [userBasicInfo, setUserBasicInfo] = useState<{
    displayName?: string;
    id?: string;
  }>();

  useEffect(() => {
    getUserBasicInfo((userBasicInfo) => {
      if (isMounted()) setUserBasicInfo(userBasicInfo);
    }, hit.objectID);
  }, [hit, isMounted, setUserBasicInfo]);

  return (
    <Container
      className="cursor-pointer text-secondary hover:text-accent items-center gap-2"
      onClick={() => {
        setUsers((users: UserBasicInfo[]) => {
          if (existingUsers.length + users.length >= GROUP_MAX) {
            message.error(`Groups can have a max of ${GROUP_MAX} people!`);
            return users;
          }
          users.push(userBasicInfo);
          return [...users];
        });
      }}
    >
      <Container className="gap-1">
        {userBasicInfo && (
          <MakeAvatar
            displayName={hit.displayName}
            size="small"
            userBasicInfo={userBasicInfo}
          />
        )}
        <Container className="items-center justify-center flex-1 overflow-hidden !text-inherit">
          <h5 className="!text-inherit truncate font-normal text-secondary">{hit.displayName}</h5>
        </Container>
      </Container>
      {userBasicInfo && (
        <KarmaBadge
          noOnClick={true}
          noTooltip={true}
          userBasicInfo={userBasicInfo}
        />
      )}
    </Container>
  );
}

function DisplayExistingUser({
  groupChatEditting,
  setExistingUsers,
  user,
  userBasicInfo,
}: {
  groupChatEditting?: {
    chat_name?: string;
    group_owner?: string;
    id?: string;
    members?: string[];
  };
  setExistingUsers: Dispatch<SetStateAction<UserBasicInfo[]>>;
  user: UserBasicInfo;
  userBasicInfo: UserBasicInfo;
}) {
  const isMounted = useIsMounted();
  const [isUserOnline, setIsUserOnline] = useState(false);

  useEffect(() => {
    let isUserOnlineSubscribe: (() => void) | undefined;

    isUserOnlineSubscribe = getIsUserOnline((isUserOnlineObj) => {
      if (isUserOnlineObj && isUserOnlineObj.state && isMounted()) {
        if (isUserOnlineObj.state === "online") setIsUserOnline(true);
        else setIsUserOnline(false);
      }
    }, user.id);

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [isMounted, user]);

  return (
    <Container className="items-center rounded gap-2">
      <Container className="items-center gap-2">
        <MakeAvatar
          displayName={user.displayName}
          size="small"
          userBasicInfo={user}
        />
        <Link
          className="items-center justify-center flex-1 overflow-hidden !text-inherit gap-1"
          to={"/profile?" + user.id}
        >
          <h5 className="cursor-pointer hover:underline truncate text-secondary">{user.displayName}</h5>
        </Link>
        {isUserOnline && <div className="shrink-0 size-4 rounded-full bg-online" />}
      </Container>
      <KarmaBadge noOnClick={true} noTooltip={true} userBasicInfo={user} />
      {groupChatEditting && groupChatEditting.group_owner === userBasicInfo.id && (
        <FontAwesomeIcon
          className="cursor-pointer text-secondary hover:border-danger hover:text-danger"
          icon={faXmark}
          onClick={() => {
            if (user.id === userBasicInfo.id) {
              return message.error("You can not remove yourself.");
            }

            setExistingUsers((users: UserBasicInfo[]) => {
              users.splice(
                users.findIndex((user2) => user2.id === user.id),
                1
              );
              return [...users];
            });
          }}
        />
      )}
    </Container>
  );
}

export default GroupChatCreateModal;
