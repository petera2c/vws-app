import { useEffect, useState } from "react";
import { onSnapshot, type DocumentSnapshot } from "./firestore";

type DocRef = {
  collection: string;
  id: string;
} | null;

export const useDocument = (ref: DocRef) => {
  const [snapshot, setSnapshot] = useState<DocumentSnapshot>();

  useEffect(() => {
    if (!ref) {
      setSnapshot(undefined);
      return;
    }
    return onSnapshot(ref, (next) => {
      setSnapshot(next);
    });
  }, [ref?.collection, ref?.id]);

  return [snapshot];
};
