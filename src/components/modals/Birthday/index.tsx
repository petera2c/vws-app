import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Space } from "antd";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";

import { getIsMobileOrTablet, useIsMounted } from "../../../util";

function BirthdayModal({ close }: { close: () => void }) {
  const isMounted = useIsMounted();

  const [canClose, setCanClose] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    setTimeout(() => {
      if (isMounted()) setCanClose(true);
    }, 2000);
  }, [isMounted]);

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
            <h1 className="!text-accent !fill-accent text-center">Happy Birthday!</h1>
            <h4 className="text-center">
              We are so happy to celebrate this special day with you!
            </h4>
          </Container>
          <Link to="/birthday-post">
            <Button onClick={close} size="large" type="primary">
              Create Birthday Post
            </Button>
          </Link>
          <Space>
            <FontAwesomeIcon className="!text-accent !fill-accent" icon={faCakeCandles} size="5x" />
            <FontAwesomeIcon
              className="text-purple"
              icon={faCakeCandles}
              size="5x"
            />
            <FontAwesomeIcon
              className="!text-orange !fill-orange"
              icon={faCakeCandles}
              size="5x"
            />
            <FontAwesomeIcon className="text-danger" icon={faCakeCandles} size="5x" />
            <FontAwesomeIcon
              className="text-green"
              icon={faCakeCandles}
              size="5x"
            />
          </Space>
        </Space>
      </Container>
      <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" />
    </Container>
  );
}

export default BirthdayModal;
