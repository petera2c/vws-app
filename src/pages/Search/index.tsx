import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Space } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import User from "../../components/User";
import Vent from "../../components/Vent";

import { capitolizeFirstChar, getIsMobileOrTablet } from "../../util";
import { searchUsers, searchVents } from "./util";

function SearchPage() {
  const location = useLocation();
  let search = "";
  if (location.search) {
    try {
      search = decodeURI(location.search.substring(1, location.search.length));
    } catch {
      search = location.search.substring(1, location.search.length);
    }
  }

  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [isUsers, setIsUsers] = useState(true);
  const [users, setUsers] = useState([]);
  const [vents, setVents] = useState([]);

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    if (isUsers) {
      searchUsers(search, setUsers);
    } else {
      searchVents(search, setVents);
    }
  }, [search, isUsers]);

  return (
    <Page className="items-center bg-page p-4" title={search ? search : "Search"}>
      <Container className="gap-4">
        <button
          className={
            "flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent !font-normal py-2 px-4 mb-4 rounded-lg " + (isUsers ? "active" : "")
          }
          onClick={() => setIsUsers(true)}
        >
          Users
        </button>
        <button
          className={
            "flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent !font-normal py-2 px-4 mb-4 rounded-lg " + (isUsers ? "" : "active")
          }
          onClick={() => setIsUsers(false)}
        >
          Vents
        </button>
      </Container>
      {isUsers && (
        <Container
          className={
            "flex shrink-0 flex-wrap items-center justify-center gap-4 " +
            (isMobileOrTablet
              ? "relative min-w-[280px] w-screen max-w-[800px]"
              : "relative min-w-[280px] w-[50vw] max-w-[1000px]")
          }
        >
          {users &&
            users.map((user) => {
              const displayName = user.displayName
                ? capitolizeFirstChar(user.displayName)
                : "Anonymous";

              return (
                <User
                  displayName={displayName}
                  key={user.objectID}
                  showAdditionaluserInformation={false}
                  showMessageUser={false}
                  userID={user.objectID}
                />
              );
            })}
          {!users && <LoadingHeart />}
          {users && users.length === 0 && (
            <EmptyState>No users found.</EmptyState>
          )}
        </Container>
      )}
      {!isUsers && (
        <Container
          className={
            "flex-col items-center " +
            (isMobileOrTablet
              ? "relative min-w-[280px] w-screen max-w-[800px]"
              : "relative min-w-[280px] w-[50vw] max-w-[1000px]")
          }
        >
          {vents && (
            <Space className="w-full" direction="vertical" size="middle">
              {vents &&
                vents.map((vent, index) => (
                  <Vent
                    key={vent.id}
                    previewMode={true}
                    showVentHeader={false}
                    ventID={vent.id}
                    ventIndex={index}
                    ventInit={vent}
                    searchPreviewMode={true}
                  />
                ))}
            </Space>
          )}
          {!vents && <LoadingHeart />}
          {vents && vents.length === 0 && (
            <EmptyState>No vents found.</EmptyState>
          )}
        </Container>
      )}
    </Page>
  );
}

export default SearchPage;
