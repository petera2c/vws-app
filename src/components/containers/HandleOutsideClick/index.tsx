import React, { useEffect, useRef } from "react";

import Container from "../Container";

type HandleOutsideClickProps = {
  children?: React.ReactNode;
  className?: string;
  close: (value?: boolean) => void;
  style?: React.CSSProperties;
};

function HandleOutsideClickContainer(props: HandleOutsideClickProps) {
  const { children, close } = props;
  const someRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        someRef.current &&
        event.target instanceof Node &&
        !someRef.current.contains(event.target)
      )
        close();
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [close]);

  return (
    <Container forwardedRef2={someRef} {...props}>
      {children}
    </Container>
  );
}

export default HandleOutsideClickContainer;
