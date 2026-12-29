import React, { useContext, useEffect } from "react";

import { UserContext } from "../../context";

import Container from "../containers/Container";

type MakeAdProps = {
  banner?: boolean;
  className?: string;
  layoutKey?: string;
  slot: string;
};

type GoogleAdProps = {
  className?: string;
  client: string;
  format: string;
  layoutKey?: string;
  responsive: string;
  slot: string;
  style: React.CSSProperties;
};

function GoogleAd({
  className,
  client,
  format,
  layoutKey = "",
  responsive,
  slot,
  style,
}: GoogleAdProps) {
  useEffect(() => {
    const adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle = adsbygoogle;
    try {
      adsbygoogle.push({});
    } catch (error) {
      console.error(error);
    }
  }, []);

  return (
    <ins
      className={className}
      data-ad-client={client}
      data-ad-format={format}
      data-ad-layout-key={layoutKey}
      data-ad-slot={slot}
      data-full-width-responsive={responsive}
      style={style}
    />
  );
}

function MakeAd({ banner, className, layoutKey, slot }: MakeAdProps) {
  const { user, userSubscription } = useContext(UserContext);
  const subscriptionPending = Boolean(user) && userSubscription === undefined;

  if (banner) {
    if (
      subscriptionPending &&
      process.env.NODE_ENV === "production"
    )
      return (
        <Container
          className={"w-full " + className}
          style={{
            minWidth: "240px",
            width: "100%",
            maxWidth: "1000px",
            minHeight: "100px",
            height: "180px",
            maxHeight: "300px",
          }}
        />
      );
    if (!userSubscription && process.env.NODE_ENV === "production")
      return (
        <Container className={"w-full flex-col " + className}>
          <GoogleAd
            className="adsbygoogle"
            client="ca-pub-5185907024931065"
            format="fluid"
            layoutKey={layoutKey}
            responsive="true"
            slot={slot}
            style={{
              display: "block",
              minWidth: "240px",
              width: "100%",
              maxWidth: "1000px",
              minHeight: "100px",
              height: "180px",
              maxHeight: "300px",
            }}
          />
        </Container>
      );
    else
      return (
        <Container
          className={"w-full items-center justify-center bg-[orange] rounded-lg " + className}
          style={{
            minWidth: "100px",
            width: "100%",
            maxWidth: "1000px",
            minHeight: "100px",
            height: "180px",
            maxHeight: "800px",
          }}
        >
          <h1>Ad</h1>
        </Container>
      );
  } else {
    if (
      subscriptionPending &&
      process.env.NODE_ENV === "production"
    )
      return (
        <Container
          className={"w-full " + className}
          style={{
            minWidth: "100px",
            width: "100%",
            maxWidth: "1000px",
            minHeight: "100px",
            height: "240px",
            maxHeight: "800px",
          }}
        />
      );
    if (!userSubscription && process.env.NODE_ENV === "production")
      return (
        <Container className={"w-full " + className}>
          <GoogleAd
            className="adsbygoogle"
            client="ca-pub-5185907024931065"
            format=""
            responsive="true"
            slot={slot}
            style={{
              display: "block",
              minWidth: "100px",
              width: "100%",
              maxWidth: "1000px",
              minHeight: "100px",
              height: "240px",
              maxHeight: "800px",
            }}
          />
        </Container>
      );
    else
      return (
        <Container
          className={"items-center justify-center bg-[orange] rounded-lg " + className}
          style={{
            minWidth: "100px",
            width: "100%",
            maxWidth: "1000px",
            minHeight: "100px",
            height: "240px",
            maxHeight: "800px",
          }}
        >
          <h1>Ad</h1>
        </Container>
      );
  }
}

export default MakeAd;
