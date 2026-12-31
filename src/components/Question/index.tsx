import React, { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import TextArea from "react-textarea-autosize";
import { Button } from "antd";
import { message, modal } from "../../antdMessage";

import { faClock } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type { Question as QuestionType, StarterModalState, UserBasicInfo } from "../../types";
import type { Dispatch, SetStateAction } from "react";

import {
  getUserBasicInfo,
  isUserKarmaSufficient,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import { answerQuestion, deleteQuestion, selectAnswerPlaceholder } from "./util";

dayjs.extend(relativeTime);

const questionTime = (question: QuestionType) => {
  if (question.answered && question.answered_timestamp)
    return question.answered_timestamp;
  return question.server_timestamp;
};

type QuestionProps = {
  question: QuestionType;
  setQuestions?: Dispatch<SetStateAction<QuestionType[]>>;
};

function Question({ question, setQuestions }: QuestionProps) {
  const isMounted = useIsMounted();
  const { user, userBasicInfo } = useContext(UserContext);

  const [answerString, setAnswerString] = useState("");
  const [answerPlaceholder] = useState(() => selectAnswerPlaceholder());
  const [askerBasicInfo, setAskerBasicInfo] = useState<UserBasicInfo>({});
  const [saving, setSaving] = useState(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);

  const isProfileOwner = Boolean(user && question.profileUserID === user.uid);
  const canDelete = Boolean(
    user && (question.is_mine || question.userID === user.uid || question.profileUserID === user.uid)
  );
  let askerUserID = question.userID;
  if (question.is_anonymous) askerUserID = undefined;

  useEffect(() => {
    if (question.is_anonymous) {
      if (isMounted()) setAskerBasicInfo({ displayName: "Anonymous" });
    } else if (question.author) {
      if (isMounted()) setAskerBasicInfo(question.author);
    } else if (question.userID)
      getUserBasicInfo((newBasicUserInfo) => {
        if (isMounted()) setAskerBasicInfo(newBasicUserInfo);
      }, question.userID);
    else if (isMounted()) setAskerBasicInfo({ displayName: "Anonymous" });
  }, [isMounted, question.author, question.is_anonymous, question.userID]);

  return (
    <Container className="w-full flex-col bg-surface rounded-lg p-4 gap-2">
      <Container className="justify-between">
        <DisplayName
          displayName={askerBasicInfo.displayName}
          userBasicInfo={askerBasicInfo}
          userID={askerUserID}
        />
        {canDelete && (
          <Button
            onClick={() => {
              modal.confirm({
                title: "Delete Question",
                content: "Are you sure you would like to delete this question?",
                centered: true,
                onOk: () => {
                  if (question.id) deleteQuestion(question.id, setQuestions);
                },
              });
            }}
          >
            Delete
          </Button>
        )}
      </Container>
      <p className="break-all overflow-hidden">{question.question}</p>
      {question.answered && question.answer && (
        <Container className="flex-col bg-surface-muted rounded-lg p-4 gap-2">
          <h6>Answer</h6>
          <p className="break-all overflow-hidden">{question.answer}</p>
        </Container>
      )}
      {!question.answered && isProfileOwner && (
        <Container className="flex-col gap-2">
          <label className="sr-only" htmlFor="question-answer">
            Answer
          </label>
          <TextArea
            className="w-full py-2 px-4 rounded"
            id="question-answer"
            minRows={2}
            onChange={(event) => {
              if (event.target.value.length > 500)
                return message.error("Answer has a maximum of 500 characters");
              setAnswerString(event.target.value);
            }}
            placeholder={answerPlaceholder}
            value={answerString}
          />
          <Button
            onClick={async () => {
              const userInteractionIssues = userSignUpProgress(user);
              if (userInteractionIssues) {
                if (userInteractionIssues === "NSI") setStarterModal(true);
                return;
              }
              if (!isUserKarmaSufficient(userBasicInfo))
                return message.error(
                  "Your karma is too low to interact with this"
                );
              if (!answerString.trim()) return;
              const nextAnswer = answerString.trim();
              setAnswerString("");
              setSaving(true);
              await answerQuestion(nextAnswer, question, setQuestions);
              if (isMounted()) setSaving(false);
            }}
            disabled={saving}
            size="large"
            type="primary"
          >
            Answer
          </Button>
        </Container>
      )}
      {!question.answered && !isProfileOwner && (
        <p className="text-muted">Waiting for an answer</p>
      )}
      <Container className="items-center">
        <FontAwesomeIcon className="text-muted mr-2" icon={faClock} />
        <p className="text-muted text-base">
          {dayjs(questionTime(question)).fromNow()}
        </p>
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Container>
  );
}

export default Question;
