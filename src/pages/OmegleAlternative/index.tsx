import React from "react";
import { Link } from "react-router-dom";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";
import SubscribeColumn from "../../components/SubscribeColumn";

function OmegleAlternativePage() {
  return (
    <Page className="p-4">
      <Container>
        <Container className="flex-1 flex-col bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8">
          <h1 className="text-center">An Omegle Alternative for Conversation</h1>
          <p>
            People look for sites like Omegle when they want to talk to someone
            new. Vent With Strangers is a venting community with 18+ video chat
            for lonely people who want a conversation.
          </p>
          <p>
            The goal of video chat here is to talk. You can share how you feel,
            listen to someone else, or just have a normal conversation with a
            stranger. This is not an adult site. Nudity, masturbation, and
            sexual behavior are banned.
          </p>
          <h4>How video chat works</h4>
          <p>
            Create an account, verify your email, and add your birthday. Video
            chat is only for people 18 and older. Press Start to meet another
            adult, talk or type, then press Next if you want a new conversation.
          </p>
          <h4>Venting is still the heart of the site</h4>
          <p>
            You can also post an anonymous vent and get supportive comments.
            Many people use both: they vent when they need to be heard, and
            they video chat when they want to talk live.
          </p>
          <p>
            <Link className="!text-accent !fill-accent" to="/chat-with-strangers">
              Talk with strangers on video
            </Link>
            {" · "}
            <Link className="!text-accent !fill-accent" to="/vent-to-strangers">
              Post a vent
            </Link>
            {" · "}
            <Link className="!text-accent !fill-accent" to="/vent-chat">
              Vent chat online
            </Link>
            {" · "}
            <Link className="!text-accent !fill-accent" to="/rules">
              Read the rules
            </Link>
          </p>
        </Container>
        <SubscribeColumn />
      </Container>
    </Page>
  );
}

export default OmegleAlternativePage;
