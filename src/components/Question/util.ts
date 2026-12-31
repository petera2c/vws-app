import {
  collection,
  deleteDoc,
  doc,
  newDocId,
  setDoc,
  Timestamp,
  updateDoc,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "../../types";

export const answerQuestion = async (
  answer: string,
  question: Question,
  setQuestions?: Dispatch<SetStateAction<Question[]>>
) => {
  if (!question.id) return;
  const answeredTimestamp = Timestamp.now().toMillis();
  if (setQuestions)
    setQuestions((questions) =>
      questions.map((item) => {
        if (item.id !== question.id) return item;
        return {
          ...item,
          answer,
          answered: true,
          answered_timestamp: answeredTimestamp,
        };
      })
    );
  await updateDoc(doc(db, "questions", question.id), {
    answer,
    answered: true,
    answered_timestamp: answeredTimestamp,
  });
  trackEvent("answer_question");
  message.success("Answer posted!");
};

export const askQuestion = async (
  profileUserID: string,
  question: string,
  user: User,
  setQuestions?: Dispatch<SetStateAction<Question[] | undefined>>
) => {
  const questionID = newDocId();
  const server_timestamp = Timestamp.now().toMillis();
  if (setQuestions)
    setQuestions((questions) => [
      {
        id: questionID,
        answered: false,
        profileUserID,
        question,
        server_timestamp,
        userID: user.uid,
      },
      ...(questions || []),
    ]);
  await setDoc(doc(db, "questions", questionID), {
    answered: false,
    profileUserID,
    question,
    server_timestamp,
    userID: user.uid,
  });
  trackEvent("ask_question");
  message.success("Question sent!");
};

export const deleteQuestion = async (
  questionID: string,
  setQuestions?: Dispatch<SetStateAction<Question[]>>
) => {
  if (setQuestions)
    setQuestions((questions) =>
      questions.filter((question) => question.id !== questionID)
    );
  await deleteDoc(doc(db, "questions", questionID));
  message.success("Question deleted!");
};
