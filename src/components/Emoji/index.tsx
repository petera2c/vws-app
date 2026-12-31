import React, { useContext, useState } from "react";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";

import { ThemeContext } from "../../context";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";

import { Button } from "antd";

import HandleOutsideClick from "../containers/HandleOutsideClick";

type EmojiProps = {
  handleChange: (value: string) => void;
  top?: boolean;
};

function Emoji({ handleChange, top }: EmojiProps) {
  const { colorScheme } = useContext(ThemeContext);
  const [displayEmojiDropdown, setDisplayEmojiDropdown] = useState(false);
  let style: React.CSSProperties = {
    position: "absolute",
    top: "100%",
    right: 0,
    display: displayEmojiDropdown ? "" : "none",
    zIndex: 10,
  };

  if (top)
    style = {
      position: "absolute",
      bottom: "100%",
      right: 0,
      display: displayEmojiDropdown ? "" : "none",
      zIndex: 10,
    };

  return (
    <HandleOutsideClick
      className="flex-col relative p-2 mx-2"
      close={setDisplayEmojiDropdown}
    >
      <Button
        aria-label="Emoji"
        onClick={() => setDisplayEmojiDropdown(!displayEmojiDropdown)}
        type="text"
      >
        <FontAwesomeIcon className="text-muted" icon={faFaceSmile} />
      </Button>
      <div style={style}>
        <Picker
          data={data}
          theme={colorScheme}
          onEmojiSelect={(emojiObject: { native?: string }) => {
            setDisplayEmojiDropdown(false);
            if (emojiObject.native) handleChange(emojiObject.native);
          }}
        />
      </div>
    </HandleOutsideClick>
  );
}

export default Emoji;
