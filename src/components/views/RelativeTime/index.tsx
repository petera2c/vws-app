import React from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { faClock } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";

dayjs.extend(relativeTime);

type RelativeTimeProps = {
  clock?: boolean;
  inline?: boolean;
  timestamp?: number;
};

function RelativeTime({ clock, inline, timestamp }: RelativeTimeProps) {
  if (!timestamp) return null;

  const label = dayjs(timestamp).fromNow();

  if (inline) {
    return <time dateTime={dayjs(timestamp).toISOString()}>{label}</time>;
  }

  if (!clock)
    return (
      <p className="text-muted text-base">{label}</p>
    );

  return (
    <Container className="items-center">
      <FontAwesomeIcon className="text-muted mr-2" icon={faClock} />
      <p className="text-muted text-base">{label}</p>
    </Container>
  );
}

export default RelativeTime;
