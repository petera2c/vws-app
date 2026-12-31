import React from "react";
import { Link } from "react-router-dom";
import { Button, Modal } from "antd";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function BirthdayModal({ close }: { close: () => void }) {
  return (
    <Modal
      footer={
        <Link to="/birthday-post">
          <Button onClick={close} type="primary">
            Create Birthday Post
          </Button>
        </Link>
      }
      onCancel={close}
      open
      title="Happy Birthday!"
    >
      <p className="mb-4 text-center">
        We are so happy to celebrate this special day with you!
      </p>
      <div className="flex items-center justify-center gap-4">
        <FontAwesomeIcon className="!text-accent !fill-accent" icon={faCakeCandles} size="3x" />
        <FontAwesomeIcon className="text-purple" icon={faCakeCandles} size="3x" />
        <FontAwesomeIcon className="!text-orange !fill-orange" icon={faCakeCandles} size="3x" />
      </div>
    </Modal>
  );
}

export default BirthdayModal;
