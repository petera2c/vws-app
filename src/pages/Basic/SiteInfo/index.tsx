import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInstagram } from "@fortawesome/free-brands-svg-icons/faInstagram";
import { faFacebook } from "@fortawesome/free-brands-svg-icons/faFacebook";
import { faLinkedin } from "@fortawesome/free-brands-svg-icons/faLinkedin";

import Container from "../../../components/containers/Container";
import KarmaBadge from "../../../components/views/KarmaBadge";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";

function AboutUsPage() {
  const [activeBadge, setActiveBadge] = useState(0);

  return (
    <Page className="p-4">
      <Container>
        <Container className="flex-1 flex-col bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8">
          <Container className="flex-col gap-2">
            <h1 className="text-center">Vent Online With People Who Care</h1>
            <p className="text-center font-normal mb-4">
              People care and help is here. Vent and chat anonymously to be a
              part of a community committed to making the world a better place.
              This is a website for people that want to be heard and people that
              want to listen. Your mental health is our priority.
            </p>
          </Container>

          <Container className="flex-col gap-2">
            <Link to="/quote-contest">
              <h4>Monthly Feel Good Quote Contest</h4>
            </Link>
            <p>
              Every month we display a feel good quote. The winner from this
              contest will be show cased for the following month. Submit your
              quote to potentially win.
            </p>
          </Container>

          <Container className="flex-col gap-2">
            <h4>What the Heck are Karma Points?</h4>
            <p>
              Karma Points are gained when your vent, comment, or quote gets
              upvoted or when you reach a new{" "}
              <Link className="!text-accent !fill-accent" to="/rewards">
                milestone
              </Link>
              . Karma points will be lost if a trusted member reports you.
            </p>
          </Container>

          <Container className="flex-col">
            <h4 className="text-center">With Great Power Comes Great Responsibility</h4>
            <Container className="flex-col gap-2">
              <p className="text-center">Click on a badge to learn more</p>
              <Container className="w-full items-center justify-center flex shrink-0 flex-wrap gap-4">
                <Button aria-label="Basic Orange Badge" onClick={() => setActiveBadge(0)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 50 }} />
                </Button>
                <Button aria-label="Basic Red Badge" onClick={() => setActiveBadge(1)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 100 }} />
                </Button>
                <Button aria-label="Basic Green Badge" onClick={() => setActiveBadge(2)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 250 }} />
                </Button>
                <Button aria-label="Basic Blue Badge" onClick={() => setActiveBadge(3)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 500 }} />
                </Button>
                <Button aria-label="Super Orange Badge" onClick={() => setActiveBadge(4)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 1000 }} />
                </Button>
                <Button aria-label="Super Red Badge" onClick={() => setActiveBadge(5)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 2500 }} />
                </Button>
                <Button aria-label="Super Green Badge" onClick={() => setActiveBadge(6)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 5000 }} />
                </Button>
                <Button aria-label="Super Blue Badge" onClick={() => setActiveBadge(7)} type="text">
                  <KarmaBadge noOnClick userBasicInfo={{ karma: 10000 }} />
                </Button>
              </Container>
              <Container className="flex-col w-full items-center justify-center pb-4">
                <h2>{badgeDescriptions[activeBadge].title}</h2>
                <ul>
                  {badgeDescriptions[activeBadge].benefits.map(
                    (benefit, index) => (
                      <li key={index}>{benefit}</li>
                    )
                  )}
                </ul>
              </Container>
            </Container>
          </Container>

          <Container className="flex-col gap-2">
            <h4>What Can You Do on VWS?</h4>
            <ul className="pl-6">
              <Container className="flex-col gap-2">
                <li>
                  <Link className="!font-normal" to="/chat-with-strangers">
                    Talk with strangers on video if you are 18 or older
                  </Link>
                </li>
                <li>Chat anonymously with strangers</li>
                <li>
                  <Link
                    className="!font-normal"
                    to="/vent-to-strangers"
                  >
                    Create vents anonymously
                  </Link>
                </li>
                <li>
                  <Link className="!font-normal" to="/vent-chat">
                    Use the vent chat
                  </Link>
                </li>
                <li>
                  <Link className="!font-normal" to="/vent-anonymously">
                    Learn how anonymous venting works
                  </Link>
                </li>
                <li>
                  <Link className="!font-normal" to="/venting-websites">
                    Compare ways to vent online
                  </Link>
                </li>
                <li>Comment on vents anonymously</li>
                <li>
                  Tag someone in a post or comment by placing @ before their
                  username
                </li>
                <li>Earn Karma Points</li>
              </Container>
            </ul>
          </Container>

          <Container className="flex-col gap-2">
            <h4>How Do You Gain Karma Points?</h4>
            <ul className="pl-6">
              <Container className="flex-col gap-2">
                <li>
                  <span className="text-green">+4</span> For an upvote on your
                  comment
                </li>
                <li>
                  <span className="text-green">+4</span> For an upvote on your vent
                </li>
                <li>
                  <span className="text-green">+2</span> For an upvote on your quote
                </li>
                <li>
                  You can also earn karma through{" "}
                  <Link className="!text-accent !fill-accent" to="/rewards">
                    Rewards
                  </Link>
                </li>
                <li>
                  <span className="text-danger">- 30</span> When a trusted member
                  reports you
                </li>
              </Container>
            </ul>
          </Container>

          <Container className="flex-col gap-2">
            <h4>If you have any issues please email us at</h4>
            <p>
              <a className="!text-accent !fill-accent" href="mailto:ventwithstrangers@gmail.com">
                ventwithstrangers@gmail.com
              </a>
            </p>
          </Container>

          <h6 className="font-bold">Follow Us on Social Media!</h6>
          <Container className="gap-4">
            <a
              className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-xl pb-1"
              href="https://blog.ventwithstrangers.com"
              rel="noopener noreferrer"
              target="_blank"
            >
              VWS Blog
            </a>
            <a
              aria-label="Instagram"
              href="https://www.instagram.com/ventwithstrangers/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FontAwesomeIcon
                className="cursor-pointer border border-line text-on-accent fill-on-accent flex shrink-0 items-center justify-center rounded-full !size-8 h-8 p-2"
                icon={faInstagram}
                style={{
                  backgroundColor: "#cd486b",
                }}
              />
            </a>
            <a
              aria-label="Facebook"
              href="https://www.facebook.com/ventwithstrangers"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FontAwesomeIcon
                className="cursor-pointer border border-line text-on-accent fill-on-accent flex shrink-0 items-center justify-center rounded-full !size-8 h-8 p-2"
                icon={faFacebook}
                style={{
                  backgroundColor: "#3b5998",
                }}
              />
            </a>
            <a
              aria-label="LinkedIn"
              href="https://www.linkedin.com/company/vent-with-strangers/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FontAwesomeIcon
                className="cursor-pointer border border-line text-on-accent fill-on-accent flex shrink-0 items-center justify-center rounded-full !size-8 h-8 p-2"
                icon={faLinkedin}
                style={{
                  backgroundColor: "#0e76a8",
                }}
              />
            </a>
          </Container>
        </Container>
        <SubscribeColumn />
      </Container>
    </Page>
  );
}

const badgeDescriptions = [
  {
    benefits: ["Can create a vent once every 4 hours"],
    title: "Basic Orange Badge",
  },
  {
    benefits: ["Can create a vent once every 3 hours"],
    title: "Basic Red Badge",
  },
  {
    benefits: ["Can create a vent once every 2 hours"],
    title: "Basic Green Badge",
  },
  {
    benefits: ["Can create a vent once every 1 hour"],
    title: "Basic Blue Badge",
  },
  {
    benefits: ["Can create a vent once every 1 hour"],
    title: "Super Orange Badge",
  },
  {
    benefits: ["Can create a vent once every 1 hour"],
    title: "Super Red Badge",
  },
  {
    benefits: ["Can create a vent once every 1 hour"],
    title: "Super Green Badge",
  },
  {
    benefits: ["Can create a vent once every 1 hour"],
    title: "Super Blue Badge",
  },
];

export default AboutUsPage;
