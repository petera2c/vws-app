import React from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { faClock } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";

dayjs.extend(relativeTime);

type RelativeTimeProps = {
  clock?: boolean;
  timestamp?: number;
};

function RelativeTime({ clock, timestamp }: RelativeTimeProps) {
  if (!timestamp) return null;

  if (!clock)
    return (
      <p className="text-muted text-base">{dayjs(timestamp).fromNow()}</p>
    );

  return (
    <Container className="items-center">
      <FontAwesomeIcon className="text-muted mr-2" icon={faClock} />
      <p className="text-muted text-base">{dayjs(timestamp).fromNow()}</p>
    </Container>
  );
}

export default RelativeTime;
