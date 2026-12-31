import React from "react";
import { Link } from "react-router-dom";

import { viewTagFunction } from "../../../util";

function TagChip({ tag }: { tag: string }) {
  return (
    <Link
      className="cursor-pointer !text-secondary border border-line hover:!text-accent hover:border-accent rounded px-2 py-1 text-sm"
      onClick={(event) => event.stopPropagation()}
      to={"/tags/" + tag}
    >
      {viewTagFunction(tag)}
    </Link>
  );
}

export default TagChip;
