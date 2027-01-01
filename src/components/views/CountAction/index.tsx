import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

type CountActionProps = {
  active?: boolean;
  ariaLabel: string;
  count?: number;
  icon: IconDefinition;
  onClick?: () => void;
  to?: string;
};

function CountAction({
  active,
  ariaLabel,
  count,
  icon,
  onClick,
  to,
}: CountActionProps) {
  const iconNode = (
    <FontAwesomeIcon
      className={`${active ? "text-danger" : "text-muted"} text-lg`}
      icon={icon}
    />
  );
  const countNode =
    count === undefined ? null : (
      <span className="text-primary">{Math.max(count || 0, 0)}</span>
    );

  if (to)
    return (
      <Link
        aria-label={ariaLabel}
        className="inline-flex items-center gap-2 text-base"
        to={to}
      >
        {iconNode}
        {countNode}
      </Link>
    );

  return (
    <Button
      aria-label={ariaLabel}
      className="!px-0 !text-base"
      onClick={onClick}
      type="text"
    >
      {iconNode}
      {countNode}
    </Button>
  );
}

export default CountAction;
