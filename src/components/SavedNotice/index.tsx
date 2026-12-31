import React, { useEffect, useState } from "react";

function SavedNotice({ savedCount }: { savedCount: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!savedCount) return;
    setVisible(true);
    const timeout = setTimeout(() => setVisible(false), 2000);
    return () => clearTimeout(timeout);
  }, [savedCount]);

  if (!visible) return null;

  return <p className="text-center">Saved</p>;
}

export default SavedNotice;
