import React from "react";
import { MentionsInput, Mention } from "react-mentions";
import type { SuggestionDataItem } from "react-mentions";

import Container from "../containers/Container";
import KarmaBadge from "../views/KarmaBadge";
import MakeAvatar from "../views/MakeAvatar";

import { capitolizeFirstChar } from "../../util";
import { findPossibleUsersToTag } from "../Vent/util";

type MentionsFieldProps = {
  id: string;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  markup: string;
  onChange: (value: string) => void;
  placeholder?: string;
  value: string;
  ventID?: string;
};

function MentionsField({
  id,
  inputRef,
  markup,
  onChange,
  placeholder,
  value,
  ventID,
}: MentionsFieldProps) {
  return (
    <MentionsInput
      className="mentions"
      id={id}
      inputRef={inputRef}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      value={value}
    >
      <Mention
        className="mentions__mention"
        data={(currentTypingTag, callback) => {
          findPossibleUsersToTag(currentTypingTag, ventID, callback);
        }}
        markup={markup}
        renderSuggestion={(entry: SuggestionDataItem) => {
          const mentionedUser = {
            displayName: entry.display,
            id: String(entry.id),
          };
          return (
            <Container className="flex-1 items-center p-2 gap-2">
              <MakeAvatar
                displayName={mentionedUser.displayName}
                userBasicInfo={mentionedUser}
              />
              <Container className="cursor-pointer text-accent hover:[&_*]:text-accent">
                <h5 className="truncate font-normal mr-2">
                  {capitolizeFirstChar(mentionedUser.displayName)}
                </h5>
              </Container>
              <KarmaBadge userBasicInfo={mentionedUser} noOnClick />
            </Container>
          );
        }}
        trigger="@"
      />
    </MentionsInput>
  );
}

export default MentionsField;
