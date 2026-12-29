import React from "react";

type ContainerProps = {
  children?: React.ReactNode;
  className?: string;
  forwardedRef2?: React.Ref<HTMLDivElement>;
  id?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
  testMode?: boolean;
};

const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  (
    {
      children,
      className,
      forwardedRef2,
      id,
      onClick,
      onMouseLeave,
      onScroll,
      style,
      testMode,
    },
    ref
  ) => {
    if (testMode) className += " !bg-danger";

    return (
      <div
        className={`flex shrink-0 box-border max-w-full transition-all duration-200 light-scrollbar ${className}`}
        id={id}
        onClick={onClick}
        onMouseLeave={onMouseLeave}
        onScroll={onScroll}
        ref={ref || forwardedRef2}
        style={style}
      >
        {children}
      </div>
    );
  }
);

export default Container;
