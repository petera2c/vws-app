import React from "react";
import { Spin } from "antd";

import Container from "../../../containers/Container";

function LoadingHeart() {
  return (
    <Container className="flex-1 w-full items-center justify-center">
      <Spin />
    </Container>
  );
}

export default LoadingHeart;
