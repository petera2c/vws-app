import React, { useContext, useState } from "react";
import { Button } from "antd";
import { message, modal } from "../../antdMessage";

import AutoTextArea from "../views/AutoTextArea";
import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import RelativeTime from "../views/RelativeTime";
import ShareButton from "../views/ShareButton";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type {
  Question as QuestionType,
  StarterModalState,
  UserBasicInfo,
} from "../../types";
import type { Dispatch, SetStateAction } from "react";
import { useAuthor } from "../../hooks/useAuthor";

import {
  isUserKarmaSufficient,
  questionHref,
  useIsMounted,
  userSignUpProgressFunction,
} from "../../util";
import { answerQuestion, deleteQuestion, selectAnswerPlaceholder } from "./util";

const anonymousAsker: UserBasicInfo = { displayName: "Anonymous" };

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
  const [saving, setSaving] = useState(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );

  const isProfileOwner = Boolean(user && question.profileUserID === user.uid);
  const canDelete = Boolean(
    user && (question.is_mine || question.userID === user.uid || question.profileUserID === user.uid)
  );
  let askerUserID = question.userID;
  if (question.is_anonymous) askerUserID = undefined;
  const askerBasicInfo = useAuthor(
    askerUserID,
    question.is_anonymous ? anonymousAsker : question.author
  );

  return (
    <Container
      className="w-full flex-col bg-surface rounded-lg p-4 gap-2"
      id={question.id ? "question-" + question.id : undefined}
    >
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
          <AutoTextArea
            className="w-full"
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
              if (signUpProgressFunction) return signUpProgressFunction();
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
      <Container className="items-center justify-between">
        {question.profileUserID && question.id && (
          <ShareButton
            path={questionHref(question.profileUserID, question.id)}
          />
        )}
        <RelativeTime clock timestamp={questionTime(question)} />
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
