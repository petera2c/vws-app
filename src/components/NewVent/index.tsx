import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loadable from "@loadable/component";
import TextArea from "react-textarea-autosize";
import { message, Space, Tooltip } from "antd";

import { faCircleQuestion } from "@fortawesome/free-solid-svg-icons";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import HandleOutsideClick from "../containers/HandleOutsideClick";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type { Dispatch, SetStateAction } from "react";
import type { Quote, StarterModalState, VentTag } from "../../types";

import {
  capitolizeFirstChar,
  countdown,
  getIsMobileOrTablet,
  isUserKarmaSufficient,
  useIsMounted,
  viewTagFunction,
} from "../../util";
import {
  checks,
  checkVentTitle,
  getQuote,
  getTags,
  getUserVentTimeOut,
  getVent,
  saveVent,
  selectEncouragingMessage,
  updateTags,
} from "./util";

const Emoji = loadable(() => import("../Emoji"));
const MakeAvatar = loadable(() => import("../views/MakeAvatar"));

const TITLE_LENGTH_MINIMUM = 0;
const TITLE_LENGTH_MAXIMUM = 100;

type NewVentComponentProps = {
  isBirthdayPost?: boolean;
  miniVersion?: boolean;
  ventID?: string;
};

function NewVentComponent({
  isBirthdayPost,
  miniVersion,
  ventID,
}: NewVentComponentProps) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const { user, userBasicInfo } = useContext(UserContext);

  const [description, setDescription] = useState("");
  const [isMinified, setIsMinified] = useState(miniVersion);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>();
  const [quote, setQuote] = useState<Quote>();
  const [saving, setSaving] = useState(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const [tags, setTags] = useState<VentTag[]>([]);
  const [tagText, setTagText] = useState("");
  const [title, setTitle] = useState("");
  const [userVentTimeOut, setUserVentTimeOut] = useState<number | false>(false);
  const [userVentTimeOutFormatted, setUserVentTimeOutFormatted] = useState("");
  const [ventTags, setVentTags] = useState<VentTag[]>([]);
  const [searchedVentTags, setSearchedVentTags] = useState<VentTag[]>([]);

  const [hasStartedToWriteVent, setHasStartedToWriteVent] = useState(false);
  const [placeholderText, setPlaceholderText] = useState("");
  const [postingDisableFunction, setPostingDisableFunction] = useState<
    false | (() => void)
  >();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isMounted()) {
      setPlaceholderText(selectEncouragingMessage());
      setIsMobileOrTablet(getIsMobileOrTablet());
    }

    getTags().then((nextTags) => {
      if (!isMounted()) return;
      setSearchedVentTags(nextTags);
      setVentTags(nextTags);
    });

    if (ventID) {
      getVent(ventID).then((vent) => {
        if (!isMounted() || !vent) return;
        setDescription(vent.description);
        setTags(vent.tags);
        setTitle(vent.title);
      });
    }

    getQuote().then((nextQuote) => {
      if (isMounted() && nextQuote) setQuote(nextQuote);
    });

    if (user) {
      getUserVentTimeOut(user.uid).then((res) => {
        const temp = checks(
          isUserKarmaSufficient(userBasicInfo),
          setStarterModal,
          user,
          userBasicInfo,
          ventID,
          res
        );
        if (isMounted()) setPostingDisableFunction(() => temp);

        if (res) {
          interval = setInterval(
            () =>
              countdown(
                isMounted,
                res,
                setUserVentTimeOut,
                setUserVentTimeOutFormatted
              ),
            1000
          );
        }
      });
    } else {
      const temp = checks(
        true,
        setStarterModal,
        user,
        userBasicInfo,
        ventID,
        false
      );
      if (isMounted()) setPostingDisableFunction(() => temp);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMounted, user, userBasicInfo, ventID]);

  return (
    <HandleOutsideClick
      className="x-fill column bg-surface br8"
      close={() => {
        if (miniVersion) setIsMinified(true);
      }}
    >
      <Container
        className={"column br4 " + (isMinified ? "pa16 gap8" : "pa32 gap16")}
      >
        {!miniVersion && quote && (
          <Container className="column flex-fill align-center">
            <h1 className="fs-22 italic tac">"{quote.value}"</h1>
            <Link to={"/profile?" + quote.userID}>
              <p className="button-8 tac lh-1">
                - {capitolizeFirstChar(quote.displayName)}
              </p>
            </Link>
          </Container>
        )}
        {!miniVersion &&
          typeof userVentTimeOut === "number" &&
          userVentTimeOut > 0 &&
          !ventID && (
          <Space direction="vertical">
            <p className="tac">
              To avoid spam, people can only post once every few hours. With
              more Karma Points you can post more often. Please come back in
            </p>
            <h1 className="tac">{userVentTimeOutFormatted}</h1>
          </Space>
        )}
        <Container className="align-center gap8">
          {(!isMobileOrTablet || (isMobileOrTablet && isMinified)) && (
            <Link to="/avatar">
              <MakeAvatar
                displayName={userBasicInfo.displayName}
                userBasicInfo={userBasicInfo}
              />
            </Link>
          )}
          <TextArea
            className="x-fill py8 px16 br4"
            onChange={(event) => {
              if (postingDisableFunction) return postingDisableFunction();

              setDescription(event.target.value);
            }}
            onClick={() => {
              setIsMinified(false);
              setHasStartedToWriteVent(true);
            }}
            placeholder={ventPlaceholder(
              isBirthdayPost,
              userVentTimeOutFormatted,
              placeholderText
            )}
            minRows={isMinified ? 1 : 3}
            value={description}
          />
          {!isMobileOrTablet && hasStartedToWriteVent && (
            <Emoji
              handleChange={(emoji) => {
                if (postingDisableFunction) return postingDisableFunction();

                setDescription(description + emoji);
              }}
            />
          )}
        </Container>
        {!isMinified && (
          <Space className="x-fill" direction="vertical">
            <h5 className="fw-400">Title</h5>
            <input
              className="x-fill py8 px16 br4"
              onChange={(e) => {
                if (postingDisableFunction) return postingDisableFunction();

                if (e.target.value.length > TITLE_LENGTH_MAXIMUM) {
                  return message.info(
                    "Vent titles can't have more than " +
                      TITLE_LENGTH_MAXIMUM +
                      " characters :("
                  );
                }

                setTitle(e.target.value);
                setSaving(false);
              }}
              placeholder="Our community is listening :)"
              type="text"
              value={title}
            />
            {title.length >= TITLE_LENGTH_MINIMUM && (
              <p className={title.length > TITLE_LENGTH_MAXIMUM ? "red" : ""}>
                {title.length}/{TITLE_LENGTH_MAXIMUM}
              </p>
            )}
          </Space>
        )}
        {!isMinified && (
          <Space className="x-fill" direction="vertical">
            <h5 className="fw-400">Tag this vent</h5>

            <input
              className="x-fill py8 px16 br4"
              onChange={(e) => {
                if (postingDisableFunction) return postingDisableFunction();

                setSearchedVentTags(
                  searchStringInArray(e.target.value, ventTags)
                );

                setTagText(e.target.value);
              }}
              placeholder="Search tags"
              type="text"
              value={tagText}
            />
            {searchedVentTags && searchedVentTags.length > 0 && (
              <Container className="wrap gap8">
                {searchedVentTags.map((tagHit) => (
                  <Tag
                    key={tagHit.id}
                    postingDisableFunction={postingDisableFunction}
                    setTags={setTags}
                    tagHit={tagHit}
                    tags={tags}
                  />
                ))}
              </Container>
            )}
          </Space>
        )}
        {!isMinified && tags && tags.length > 0 && (
          <Container className="column gap8">
            <h5>Selected Tags</h5>
            <Container className="x-fill wrap gap8">
              {tags.map((tag, index) => (
                <SelectedTag
                  postingDisableFunction={postingDisableFunction}
                  index={index}
                  key={tag.id}
                  setTags={setTags}
                  tag={tag}
                  tags={tags}
                />
              ))}
            </Container>
          </Container>
        )}

        {!isMinified && (
          <Container className="justify-end">
            {!saving && (
              <button
                className="bg-blue white px64 py8 br4"
                onClick={async () => {
                  if (postingDisableFunction) return postingDisableFunction();

                  if (!description) {
                    return message.info("You need to enter a description :)");
                  }
                  if (!checkVentTitle(title)) {
                    return;
                  }

                  setTagText("");
                  setSaving(true);

                  const vent = await saveVent(
                    isBirthdayPost,
                    tags,
                    {
                      description,
                      title,
                    },
                    ventID,
                    user
                  );
                  if (!vent) return;

                  setSaving(false);
                  navigate(
                    "/vent/" +
                      vent.id +
                      "/" +
                      vent.title
                        .replace(/[^a-zA-Z ]/g, "")
                        .replace(/ /g, "-")
                        .toLowerCase()
                  );
                }}
              >
                Submit
              </button>
            )}
          </Container>
        )}
        {isMinified && quote && (
          <Container className="flex-fill full-center">
            <Container className="column flex-fill align-center">
              <h1
                className={
                  "fs-18 no-bold grey-1 italic tac " +
                  (getIsMobileOrTablet() ? "flex-fill" : "container medium")
                }
              >
                {quote.value}
              </h1>
              <Link to={"/profile?" + quote.userID}>
                <p className="blue tac lh-1">
                  - {capitolizeFirstChar(quote.displayName)}
                </p>
              </Link>
            </Container>
            <Tooltip
              placement="bottom"
              title="Win the Feel Good Quote Contest to have your quote featured here :)"
            >
              <Link to="/quote-contest">
                <FontAwesomeIcon icon={faCircleQuestion} />
              </Link>
            </Tooltip>
          </Container>
        )}
      </Container>
      {!miniVersion && (
        <Container
          className="column pa32"
          style={{ borderTop: "2px solid var(--bg-surface-muted)" }}
        >
          <p>
            If you or someone you know is in danger, call your local emergency
            services. In the US and Canada, call or text 988.
          </p>
        </Container>
      )}
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </HandleOutsideClick>
  );
}

const ventPlaceholder = (
  isBirthdayPost: boolean | undefined,
  userVentTimeOutFormatted: string,
  placeholderText: string
) => {
  if (isBirthdayPost) return "Have the best birthday ever!";
  if (userVentTimeOutFormatted)
    return "You can vent again in " + userVentTimeOutFormatted;
  return placeholderText;
};

function searchStringInArray(str: string, strArray: VentTag[]) {
  const temp: VentTag[] = [];
  for (let j = 0; j < strArray.length; j++) {
    const tagId = strArray[j].id || strArray[j].objectID || "";
    if (tagId.match(str)) temp.push(strArray[j]);
  }
  return temp;
}

function SelectedTag({
  index,
  postingDisableFunction,
  setTags,
  tag,
  tags,
}: {
  index: number;
  postingDisableFunction?: false | (() => void);
  setTags: Dispatch<SetStateAction<VentTag[]>>;
  tag: VentTag;
  tags: VentTag[];
}) {
  return (
    <Container
      className="button-2 br4 gap8 pa8"
      onClick={() => {
        if (postingDisableFunction) return postingDisableFunction();

        let temp = [...tags];
        temp.splice(index, 1);
        setTags(temp);
      }}
    >
      <p className="ic flex-fill">{viewTagFunction(tag.id || tag.objectID)}</p>

      <FontAwesomeIcon icon={faXmark} />
    </Container>
  );
}

function Tag({
  postingDisableFunction,
  setTags,
  tagHit,
  tags,
}: {
  postingDisableFunction?: false | (() => void);
  setTags: Dispatch<SetStateAction<VentTag[]>>;
  tagHit: VentTag;
  tags: VentTag[];
}) {
  return (
    <button
      className="button-10 br4 px8 py4"
      onClick={() => {
        if (postingDisableFunction) return postingDisableFunction();

        if (tags && tags.length >= 3) {
          return message.info("You can not set more than 3 tags in a vent!");
        }
        updateTags(setTags, tagHit);
      }}
    >
      {viewTagFunction(tagHit.id)}
    </button>
  );
}

export default NewVentComponent;
