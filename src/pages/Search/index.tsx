import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Space } from "antd";

import Container from "../../components/containers/Container";
import Tabs from "../../components/Tabs";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import User from "../../components/User";
import Vent from "../../components/Vent";

import { capitolizeFirstChar, getIsMobileOrTablet, readSearchParam } from "../../util";
import type { UserBasicInfo, Vent as VentType } from "../../types";
import { searchUsers, searchVents } from "./util";

function SearchPage() {
  const location = useLocation();
  const search = readSearchParam(location.search, "q");

  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [isUsers, setIsUsers] = useState(true);
  const [users, setUsers] = useState<UserBasicInfo[]>();
  const [vents, setVents] = useState<VentType[]>();

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    if (isUsers) {
      setUsers(undefined);
      searchUsers(search, setUsers);
    } else {
      setVents(undefined);
      searchVents(search, setVents);
    }
  }, [search, isUsers]);

  return (
    <Page className="items-center bg-page p-4" title={search ? search : "Search"}>
      <Container className="w-full max-w-[1000px] mb-4 bg-surface rounded-lg">
        <Tabs
          activeKey={isUsers ? "users" : "vents"}
          items={[
            { key: "users", label: "Users" },
            { key: "vents", label: "Vents" },
          ]}
          onChange={(key) => setIsUsers(key === "users")}
        />
      </Container>
      {isUsers && (
        <Container
          className={
            "flex-1 flex shrink-0 flex-wrap items-center justify-center gap-4 " +
            (isMobileOrTablet
              ? "relative min-w-0 w-full max-w-[800px]"
              : "relative min-w-0 w-full max-w-[1000px]")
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
                  showMessageUser={false}
                  userBasicInfo={user}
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
            "flex-1 flex-col items-center " +
            (isMobileOrTablet
              ? "relative min-w-0 w-full max-w-[800px]"
              : "relative min-w-0 w-full max-w-[1000px]")
          }
        >
          {vents && (
            <Space className="w-full" orientation="vertical" size="middle">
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
