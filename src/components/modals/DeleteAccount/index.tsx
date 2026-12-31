import React, { useState } from "react";
import { Button, Input, Modal } from "antd";

function DeleteAccountModal({
  close,
  submit,
}: {
  close: () => void;
  submit: () => void;
}) {
  const [inputString, setInputString] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const canDelete = inputString === "delete permanently";

  return (
    <Modal
      footer={
        isDeleting ? null : (
          <>
            <Button onClick={close}>Cancel</Button>
            <Button
              danger
              disabled={!canDelete}
              onClick={() => {
                setIsDeleting(true);
                submit();
              }}
              type="primary"
            >
              Yes, Continue
            </Button>
          </>
        )
      }
      onCancel={close}
      open
      title="Permanently Delete Account"
    >
      <p className="mb-4">
        {isDeleting
          ? "Loading..."
          : "This will permanently delete every single item we have related to your account. None of this information will be recoverable. Are you sure you want to proceed?"}
      </p>
      {!isDeleting && (
        <label className="flex flex-col gap-2">
          Type "delete permanently" to continue
          <Input
            onChange={(event) => setInputString(event.target.value)}
            value={inputString}
          />
        </label>
      )}
    </Modal>
  );
}

export default DeleteAccountModal;
