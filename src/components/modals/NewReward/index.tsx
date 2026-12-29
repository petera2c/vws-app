import React, { useEffect, useState } from "react";
import { Space } from "antd";

import { faMeteor } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";
import { getIsMobileOrTablet } from "../../../util";

function NewRewardModal({
  close,
  newReward,
}: {
  close: () => void;
  newReward: { karma_gained?: number; title?: string };
}) {
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    setTimeout(() => setCanClose(true), 2000);
  }, []);

  return (
    <Container
      className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s]"
      onClick={() => {
        if (canClose) close();
      }}
    >
      <Container
        className={
          "fixed z-[1] max-h-[80vh] overflow-hidden flex-col items-center overflow-auto bg-surface p-8 rounded-lg " +
          (isMobileOrTablet ? "mx-2" : "relative min-w-[280px] w-[35vw] basis-auto")
        }
      >
        <Space className="flex-col w-full" size="large">
          <Container className="flex-col">
            <h1 className="!text-accent !fill-accent text-center">Congratulations!</h1>
            <h4 className="text-center">{newReward.title}</h4>
            <p className="!text-accent !fill-accent text-center">+ {newReward.karma_gained} Karma Points</p>
          </Container>
          <Space>
            <FontAwesomeIcon className="!text-accent !fill-accent" icon={faMeteor} size="5x" />
            <FontAwesomeIcon className="!text-accent !fill-accent" icon={faMeteor} size="5x" />
            <FontAwesomeIcon className="!text-accent !fill-accent" icon={faStar} size="5x" />
          </Space>
        </Space>
      </Container>
      <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" />
    </Container>
  );
}

export default NewRewardModal;
