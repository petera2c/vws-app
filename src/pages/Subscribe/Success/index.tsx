import React, { useContext, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button, Result, Space } from "antd";

import Page from "../../../components/containers/Page";

import { UserContext } from "../../../context";
import { getIsUserSubscribed } from "../../util";

function SubscriptionSuccessPage() {
  const isMounted = useRef(false);

  const { user, setUserSubscription } = useContext(UserContext);

  useEffect(() => {
    isMounted.current = true;
    if (user) getIsUserSubscribed(isMounted, setUserSubscription, user.uid);
    return () => {
      isMounted.current = false;
    };
  }, [setUserSubscription, user]);

  return (
    <Page className="bg-page items-center p-4" title="Success">
      <Space className="flex-col relative w-full min-w-0 max-w-[1000px] items-center justify-center bg-surface p-4 min-[940px]:p-8 min-[940px]:min-w-[280px] rounded-lg">
        <Result
          extra={
            <Link to="/">
              <Button size="large" type="primary">
                Go Home
              </Button>
            </Link>
          }
          status="success"
          subTitle="We are so thankful that you joined a paid plan"
          title="Subscription Successful!"
        />
      </Space>
    </Page>
  );
}

export default SubscriptionSuccessPage;
