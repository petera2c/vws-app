import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loadable from "@loadable/component";
import TextArea from "react-textarea-autosize";
import { Button, Space, Tooltip } from "antd";
import { message } from "../../antdMessage";

import { faCircleQuestion } from "@fortawesome/free-solid-svg-icons";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import HandleOutsideClick from "../containers/HandleOutsideClick";
import MakeAvatar from "../views/MakeAvatar";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import { ventPath } from "../../seo/slug";
import type { Dispatch, SetStateAction } from "react";
import type { Quote, StarterModalState, VentTag } from "../../types";

import {
  capitolizeFirstChar,
  countdown,
  getIsMobileOrTablet,
  isUserKarmaSufficient,
  profileHref,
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
  selectVentTitlePlaceholder,
  updateTags,
} from "./util";

const Emoji = loadable(() => import("../Emoji"));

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
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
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
  const [titlePlaceholderText, setTitlePlaceholderText] = useState("");
  const [postingDisableFunction, setPostingDisableFunction] = useState<
    false | (() => void)
  >();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isMounted()) {
      setPlaceholderText(selectEncouragingMessage());
      setTitlePlaceholderText(selectVentTitlePlaceholder());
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
      className="w-full flex-col bg-surface rounded-lg"
      close={() => {
        if (miniVersion) setIsMinified(true);
      }}
    >
      <Container
        className={"flex-col rounded " + (isMinified ? "p-4 gap-2" : "p-4 gap-4")}
      >
        {!miniVersion && (
          <Container className="flex-col flex-1 items-center">
            {quote && (
              <>
                <p className="text-[22px] italic text-center">"{quote.value}"</p>
                {quote.userID ? (
                  <Link to={profileHref(quote.userID)}>
                    <p className="cursor-pointer text-secondary hover:text-accent text-center leading-none">
                      - {capitolizeFirstChar(quote.displayName)}
                    </p>
                  </Link>
                ) : (
                  <p className="text-secondary text-center leading-none">
                    - {capitolizeFirstChar(quote.displayName) || "Anonymous"}
                  </p>
                )}
              </>
            )}
          </Container>
        )}
        {!miniVersion &&
          typeof userVentTimeOut === "number" &&
          userVentTimeOut > 0 &&
          !ventID && (
          <Space orientation="vertical">
            <p className="text-center">
              To avoid spam, people can only post once every few hours. With
              more Karma Points you can post more often. Please come back in
            </p>
            <h1 className="text-center">{userVentTimeOutFormatted}</h1>
          </Space>
        )}
        <Container className="items-center gap-2">
          {(!isMobileOrTablet || (isMobileOrTablet && isMinified)) && (
            <Link to="/avatar">
              <MakeAvatar
                displayName={userBasicInfo.displayName}
                userBasicInfo={userBasicInfo}
              />
            </Link>
          )}
          <label className="sr-only" htmlFor="vent-description">
            Vent
          </label>
          <TextArea
            className="w-full py-2 px-4 rounded"
            id="vent-description"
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
          <Space className="w-full" orientation="vertical">
            <label className="font-normal" htmlFor="vent-title">
              Title
            </label>
            <input
              className="w-full py-2 px-4 rounded"
              id="vent-title"
              onChange={(e) => {
                if (postingDisableFunction) return postingDisableFunction();

                if (e.target.value.length > TITLE_LENGTH_MAXIMUM) {
                  return message.error(
                    "Vent titles can't have more than " +
                      TITLE_LENGTH_MAXIMUM +
                      " characters"
                  );
                }

                setTitle(e.target.value);
                setSaving(false);
              }}
              placeholder={titlePlaceholderText}
              type="text"
              value={title}
            />
            {title.length >= TITLE_LENGTH_MINIMUM && (
              <p className={title.length > TITLE_LENGTH_MAXIMUM ? "text-danger" : ""}>
                {title.length}/{TITLE_LENGTH_MAXIMUM}
              </p>
            )}
          </Space>
        )}
        {!isMinified && (
          <Space className="w-full" orientation="vertical">
            <label className="font-normal" htmlFor="vent-tags">
              Tag this vent
            </label>

            <input
              className="w-full py-2 px-4 rounded"
              id="vent-tags"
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
              <Container className="flex shrink-0 flex-wrap gap-2">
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
          <Container className="flex-col gap-2">
            <h5>Selected Tags</h5>
            <Container className="w-full flex shrink-0 flex-wrap gap-2">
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
              <Button
                type="primary"
                onClick={async () => {
                  if (postingDisableFunction) return postingDisableFunction();

                  if (!description) {
                    return message.error("You need to enter a description");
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
                  navigate(ventPath(vent.id, vent.title));
                }}
              >
                Submit
              </Button>
            )}
          </Container>
        )}
        {isMinified && (
          <Container className="flex-1 items-center justify-center">
            {quote && (
              <>
                <Container className="flex-col flex-1 items-center">
                  <p
                    className={
                      "text-lg !font-normal text-secondary fill-secondary italic text-center " +
                      (getIsMobileOrTablet() ? "flex-1" : "relative min-w-0 w-full basis-auto")
                    }
                  >
                    {quote.value}
                  </p>
                  {quote.userID ? (
                    <Link to={profileHref(quote.userID)}>
                      <p className="!text-accent !fill-accent text-center leading-none">
                        - {capitolizeFirstChar(quote.displayName)}
                      </p>
                    </Link>
                  ) : (
                    <p className="text-secondary text-center leading-none">
                      - {capitolizeFirstChar(quote.displayName) || "Anonymous"}
                    </p>
                  )}
                </Container>
                <Tooltip
                  placement="bottom"
                  title="Win the Feel Good Quote Contest to have your quote featured here"
                >
                  <Link to="/quote-contest">
                    <FontAwesomeIcon icon={faCircleQuestion} />
                  </Link>
                </Tooltip>
              </>
            )}
          </Container>
        )}
      </Container>
      {!miniVersion && (
        <Container
          className="flex-col p-4 min-[940px]:p-8"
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
    <Button
      onClick={() => {
        if (postingDisableFunction) return postingDisableFunction();

        let temp = [...tags];
        temp.splice(index, 1);
        setTags(temp);
      }}
    >
      {viewTagFunction(tag.id || tag.objectID)}
      <FontAwesomeIcon icon={faXmark} />
    </Button>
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
    <Button
      onClick={() => {
        if (postingDisableFunction) return postingDisableFunction();

        if (tags && tags.length >= 3) {
          return message.error("You can not set more than 3 tags in a vent!");
        }
        updateTags(setTags, tagHit);
      }}
    >
      {viewTagFunction(tagHit.id)}
    </Button>
  );
}

export default NewVentComponent;
