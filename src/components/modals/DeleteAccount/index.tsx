import React, { useRef, useState } from "react";

import Container from "../../containers/Container";

function DeleteAccountModal({
  close,
  submit,
}: {
  close: () => void;
  submit: () => void;
}) {
  const textInput = useRef(null);

  const [inputString, setInputString] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s] cursor-default">
      <Container className="fixed z-[1] max-h-[80vh] overflow-hidden relative min-w-[280px] w-[50vw] max-w-[1000px] flex-col bg-surface rounded">
        <Container className="w-full justify-center bg-surface-muted py-4">
          <h4 className="text-secondary text-center">Permanently Delete Account</h4>
        </Container>
        <Container className="flex-1 flex-col w-full overflow-auto gap-4 py-4 px-8">
          <p className="text-center">
            {isDeleting
              ? "Loading..."
              : "This will permanently delete every single item we have related to your account. None of this information will be recoverable. Are you sure you want to proceed?"}
          </p>
          {!isDeleting && (
            <input
              className="rounded p-2"
              onChange={(e) => {
                setInputString(e.target.value);
              }}
              placeholder={`Type "delete permanently" to continue`}
              ref={textInput}
              value={inputString}
            />
          )}
        </Container>
        {!isDeleting && (
          <Container className="items-center justify-center border-t border-line [&.active]:border-accent p-4">
            <button
              className="text-secondary fill-secondary border border-line [&.active]:border-accent py-2 px-8 mx-1 rounded"
              onClick={() => close()}
            >
              Cancel
            </button>
            <button
              className={
                "py-2 px-8 mx-1 rounded " +
                (inputString === "delete permanently" ? "flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent" : "text-secondary fill-secondary")
              }
              onClick={() => {
                if (inputString === "delete permanently") {
                  setIsDeleting(true);
                  submit();
                } else {
                  textInput.current.focus();
                }
              }}
            >
              Yes, Continue
            </button>
          </Container>
        )}
      </Container>
      <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" onClick={close} />
    </Container>
  );
}

export default DeleteAccountModal;
