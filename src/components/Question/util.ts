import {
  addDoc,
  collection,
  deleteDoc,
  doc,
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
  await updateDoc(doc(db, "questions", question.id), {
    answer,
    answered: true,
    answered_timestamp: answeredTimestamp,
  });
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
  trackEvent("answer_question");
  message.success("Answer posted!");
};

export const askQuestion = async (
  profileUserID: string,
  question: string,
  user: User
) => {
  await addDoc(collection(db, "questions"), {
    answered: false,
    profileUserID,
    question,
    server_timestamp: Timestamp.now().toMillis(),
    userID: user.uid,
  });
  trackEvent("ask_question");
  message.success("Question sent!");
};

export const deleteQuestion = async (
  questionID: string,
  setQuestions?: Dispatch<SetStateAction<Question[]>>
) => {
  await deleteDoc(doc(db, "questions", questionID));
  if (setQuestions)
    setQuestions((questions) =>
      questions.filter((question) => question.id !== questionID)
    );
  message.success("Question deleted!");
};
