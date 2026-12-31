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
  const content = (
    <>
      <FontAwesomeIcon
        className={active ? "text-danger" : "text-muted"}
        icon={icon}
      />
      {Math.max(count || 0, 0)}
    </>
  );

  if (to)
    return (
      <Link aria-label={ariaLabel} className="inline-flex items-center" to={to}>
        {content}
      </Link>
    );

  return (
    <Button
      aria-label={ariaLabel}
      className="!px-0"
      onClick={onClick}
      type="text"
    >
      {content}
    </Button>
  );
}

export default CountAction;
