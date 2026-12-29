import React, { useContext } from "react";

import Container from "../containers/Container";
import MakeAd from "../MakeAd";
import UniqueShareLink from "../views/UniqueShareLink";

import { UserContext } from "../../context";
import { getIsMobileOrTablet } from "../../util";

type SubscribeColumnProps = {
  slot: string;
  uniqueShareLink?: boolean;
};

function SubscribeColumn({
  slot,
  uniqueShareLink = true,
}: SubscribeColumnProps) {
  const { user } = useContext(UserContext);

  if (!getIsMobileOrTablet())
    return (
      <Container className="relative min-w-[320px] w-[320px] max-w-[320px] flex-col pl-4">
        <Container className="sticky z-[1] top-0 flex-col w-full gap-4">
          {uniqueShareLink && <UniqueShareLink user={user} />}
          <MakeAd slot={slot} />
        </Container>
      </Container>
    );
  else return <div style={{ display: "none" }} />;
}

export default SubscribeColumn;

/*{user && !uniqueShareLink && (
  <Space
    className="w-full items-center justify-center bg-surface p-4 rounded-lg"
    direction="vertical"
  >
    <h4 className="text-center">Become a Subscriber</h4>
    <p className="text-center">
      Vent With Strangers needs your help. Support our team to build
      the application our community needs. Please consider
      subscribing.
    </p>
    <Link to="/subscribe">
      <Button size="large" type="primary">
        Subscribe For $1/Month
      </Button>
    </Link>
  </Space>
)}*/
