import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  newDocId,
  setDoc,
  Timestamp,
  updateDoc,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import { selectPlaceholder } from "../../util";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "../../types";

export const selectQuestionPlaceholder = () => {
  const questionPlaceholdersArray = [
    "What is your deepest secret?",
    "What is something you have never told anyone?",
    "What are you most afraid of?",
    "What do you wish more people understood about you?",
    "What is weighing on you right now?",
    "What is a dream you have not shared?",
    "What would you tell your younger self?",
    "What is something you need to get off your chest?",
  ];

  return selectPlaceholder(questionPlaceholdersArray);
};

export const selectAnswerPlaceholder = () => {
  const answerPlaceholdersArray = [
    "Write an answer",
    "Share what you think",
    "Be honest. They asked.",
    "Take your time with this",
  ];

  return selectPlaceholder(answerPlaceholdersArray);
};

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
  setQuestions?: Dispatch<SetStateAction<Question[] | undefined>>,
  anonymous?: boolean
) => {
  const questionID = newDocId();
  const server_timestamp = Timestamp.now().toMillis();
  const nextQuestion: Question = {
    id: questionID,
    answered: false,
    profileUserID,
    question,
    server_timestamp,
  };
  nextQuestion.is_mine = true;
  if (anonymous) nextQuestion.is_anonymous = true;
  else nextQuestion.userID = user.uid;
  if (setQuestions)
    setQuestions((questions) => [nextQuestion, ...(questions || [])]);
  await setDoc(doc(db, "questions", questionID), {
    answered: false,
    is_anonymous: Boolean(anonymous),
    profileUserID,
    question,
    server_timestamp,
    userID: user.uid,
  });
  trackEvent("ask_question");
  message.success("Question sent!");
};

export const getQuestion = async (questionID: string) => {
  const snapshot = await getDoc(doc(db, "questions", questionID));
  if (!snapshot.exists()) return null;
  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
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
  trackEvent("delete_question");
  message.success("Question deleted!");
};
