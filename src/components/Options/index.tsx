import React, { useState } from "react";
import { Button, Dropdown } from "antd";
import { modal } from "../../antdMessage";

import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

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

  const items = [];

  if (isOwner) {
    items.push({
      key: "edit",
      label: "Edit",
      onClick: () => {
        editFunction?.(objectID);
      },
    });
    items.push({
      key: "delete",
      danger: true,
      label: "Delete",
      onClick: () => {
        modal.confirm({
          title: "Delete",
          content: "Are you sure you would like to delete this?",
          centered: true,
          okText: "Delete",
          okButtonProps: { danger: true },
          onOk: () => {
            deleteFunction?.(objectID);
          },
        });
      },
    });
  }

  if (!isOwner) {
    items.push({
      key: "report",
      label: "Report",
      onClick: () => {
        if (canUserInteractFunction) return canUserInteractFunction();
        setReportModal(!reportModal);
      },
    });
  }

  if (!isOwner && objectUserID) {
    items.push({
      key: "block",
      label: "Block User",
      onClick: () => {
        if (canUserInteractFunction) return canUserInteractFunction();

        modal.confirm({
          title: "Block User",
          content:
            "Blocking this user will remove you from all conversations with this user and you will no longer see any of their content. Are you sure you would like to block this user?",
          centered: true,
          onOk: () => {
            if (canUserInteractFunction) return canUserInteractFunction();
            if (userID) blockUser(userID, objectUserID);
          },
        });
      },
    });
  }

  return (
    <div
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <Dropdown menu={{ items }} placement="bottomRight" trigger={["click"]}>
        <Button aria-label="More options" type="text">
          <FontAwesomeIcon className="text-muted" icon={faEllipsisVertical} />
        </Button>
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
    </div>
  );
}

export default OptionsComponent;
