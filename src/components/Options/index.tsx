import React, { useState } from "react";
import { Dropdown, Modal } from "antd";

import { faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { faUserLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import ReportModal from "../modals/Report";

import { blockUser } from "../../util";

type OptionsComponentProps = {
  canUserInteractFunction?: false | (() => void);
  deleteFunction?: (objectID?: string) => void;
  editFunction?: (objectID?: string) => void;
  isMine?: boolean;
  objectID?: string;
  objectUserID?: string;
  reportFunction?: (option: number) => void;
  userID?: string;
};

function OptionsComponent({
  canUserInteractFunction,
  deleteFunction,
  editFunction,
  isMine,
  objectID,
  objectUserID,
  reportFunction,
  userID,
}: OptionsComponentProps) {
  const [reportModal, setReportModal] = useState<boolean>();
  const isOwner = Boolean(isMine) || objectUserID === userID;

  return (
    <Container
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <Dropdown
        popupRender={() => (
          <Container className="flex-col bg-surface shadow-[var(--shadow)] rounded-lg gap-2 p-4">
            {isOwner && (
              <Container
                className="cursor-pointer text-secondary hover:text-accent items-center justify-between gap-2"
                onClick={(e) => {
                  e.preventDefault();
                  editFunction(objectID);
                }}
              >
                <p className="!text-inherit">Edit</p>
                <FontAwesomeIcon icon={faPenToSquare} />
              </Container>
            )}
            {isOwner && (
              <Container
                className="cursor-pointer text-secondary hover:text-accent items-center justify-between gap-2"
                onClick={(e) => {
                  e.preventDefault();
                  deleteFunction(objectID);
                }}
              >
                <p className="!text-inherit">Delete</p>
                <FontAwesomeIcon icon={faTrash} />
              </Container>
            )}
            {!isOwner && (
              <Container
                className="cursor-pointer text-secondary hover:text-accent items-center justify-between gap-2"
                onClick={(e) => {
                  e.preventDefault();
                  if (canUserInteractFunction) return canUserInteractFunction();

                  setReportModal(!reportModal);
                }}
              >
                <p className="!text-inherit">Report</p>
                <FontAwesomeIcon icon={faTriangleExclamation} />
              </Container>
            )}
            {!isOwner && objectUserID && (
              <Container
                className="cursor-pointer text-secondary hover:text-accent items-center justify-between gap-2"
                onClick={(e) => {
                  e.preventDefault();
                  if (canUserInteractFunction) return canUserInteractFunction();

                  Modal.confirm({
                    title: "Block User",
                    content:
                      "Blocking this user will remove you from all conversations with this user and you will no longer see any of their content. Are you sure you would like to block this user?",
                    centered: true,
                    onOk: () => {
                      if (canUserInteractFunction)
                        return canUserInteractFunction();

                      blockUser(userID, objectUserID);
                    },
                  });
                }}
              >
                <p className="!text-inherit">Block User</p>
                <FontAwesomeIcon icon={faUserLock} />
              </Container>
            )}
          </Container>
        )}
        placement="bottomRight"
        trigger={["click"]}
      >
        <Container className="cursor-pointer p-2">
          <FontAwesomeIcon className="text-muted" icon={faEllipsisVertical} />
        </Container>
      </Dropdown>

      {reportModal && (
        <ReportModal
          close={() => setReportModal(false)}
          submit={(option) => {
            if (canUserInteractFunction) return canUserInteractFunction();

            if (option !== undefined) reportFunction?.(option);
          }}
        />
      )}
    </Container>
  );
}

export default OptionsComponent;
