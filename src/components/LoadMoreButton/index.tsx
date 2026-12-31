import React from "react";
import { Button } from "antd";

type LoadMoreButtonProps = {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

function LoadMoreButton({ children, className, onClick }: LoadMoreButtonProps) {
  return (
    <Button className={className} onClick={onClick} size="large" type="primary">
      {children}
    </Button>
  );
}

export default LoadMoreButton;
