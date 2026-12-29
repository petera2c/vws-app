import React from "react";

import Container from "../../containers/Container";

function ConfirmAlertModal({
  close,
  message,
  submit,
  title,
}: {
  close: () => void;
  message: string;
  submit: () => void;
  title: string;
}) {
  return (
    <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s] cursor-default">
      <Container className="fixed z-[1] max-h-[80vh] overflow-hidden relative min-w-[280px] w-[35vw] basis-auto flex-col overflow-auto bg-surface rounded">
        <Container className="w-full justify-center bg-surface-muted py-4">
          <h4 className="text-secondary text-center">{title}</h4>
        </Container>
        <Container className="flex-col w-full p-4">
          <h5 className="text-center font-bold mb-4">{message}</h5>
        </Container>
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
              submit();
              close();
            }}
          >
            Submit
          </button>
        </Container>
      </Container>
      <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" onClick={close} />
    </Container>
  );
}

export default ConfirmAlertModal;
