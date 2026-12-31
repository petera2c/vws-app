import React from "react";
import TextArea from "react-textarea-autosize";

type AutoTextAreaProps = React.ComponentProps<typeof TextArea>;

function AutoTextArea({ className, ...props }: AutoTextAreaProps) {
  return (
    <TextArea
      className={"py-2 px-4 rounded " + (className || "")}
      {...props}
    />
  );
}

export default AutoTextArea;
