import React from "react";
import { Button, Modal } from "antd";

import { faMeteor } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function NewRewardModal({
  close,
  newReward,
}: {
  close: () => void;
  newReward: { karma_gained?: number; title?: string };
}) {
  return (
    <Modal
      footer={
        <Button onClick={close} type="primary">
          Close
        </Button>
      }
      onCancel={close}
      open
      title="Congratulations!"
    >
      <p className="text-center mb-2">{newReward.title}</p>
      <p className="!text-accent !fill-accent text-center mb-4">
        + {newReward.karma_gained} Karma Points
      </p>
      <div className="flex items-center justify-center gap-4">
        <FontAwesomeIcon className="!text-accent !fill-accent" icon={faMeteor} size="3x" />
        <FontAwesomeIcon className="!text-accent !fill-accent" icon={faStar} size="3x" />
      </div>
    </Modal>
  );
}

export default NewRewardModal;
