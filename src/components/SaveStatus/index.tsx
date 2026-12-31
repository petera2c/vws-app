import React, { useRef, useState } from "react";

import { faCheck, faEllipsis } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";

export type SaveStatusValue = "idle" | "saving" | "saved";

export function useSaveStatus() {
  const [status, setStatus] = useState<SaveStatusValue>("idle");
  const pendingSaves = useRef({ n: 0 });

  const startSave = () => {
    pendingSaves.current.n += 1;
    setStatus("saving");
  };

  const finishSave = () => {
    pendingSaves.current.n -= 1;
    if (pendingSaves.current.n > 0) return;
    pendingSaves.current.n = 0;
    setStatus("saved");
  };

  return { finishSave, startSave, status };
}

function SaveStatus({ status }: { status: SaveStatusValue }) {
  if (status === "idle") return null;

  return (
    <Container className="ml-auto size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted">
      {status === "saving" && (
        <FontAwesomeIcon
          aria-label="Saving"
          className="animate-pulse"
          icon={faEllipsis}
        />
      )}
      {status === "saved" && (
        <FontAwesomeIcon aria-label="Saved" icon={faCheck} />
      )}
    </Container>
  );
}

export default SaveStatus;
