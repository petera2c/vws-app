import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  contentAbuseKind,
  hasAbusiveContent,
  hasAbusiveName,
  independentTrustedReporterCount,
  isDisposableEmail,
  isFarmEmail,
  isTrollReporter,
  isTrustedReporter,
  karmaToRestore,
  readKarma,
  shouldBanFarmAccount,
  shouldBanReportedUser,
  shouldBanReporter,
  type Actor,
} from "./moderation";

const now = Date.parse("2026-12-30T00:00:00.000Z");
const aged = now - 30 * 24 * 60 * 60 * 1000;
const fresh = now - 2 * 24 * 60 * 60 * 1000;

const actor = (overrides: Partial<Actor> & { uid: string }): Actor => ({
  email: overrides.uid + "@gmail.com",
  displayName: overrides.uid,
  createdAt: aged,
  emailVerified: true,
  karma: 80,
  posts: 20,
  reportsFiled: 1,
  ip: "",
  banned: false,
  ...overrides,
});

describe("reporter trust", () => {
  it("rejects the historical sockpuppet pattern: new, empty, unverified, temp mail", () => {
    assert.equal(
      isTrustedReporter(
        actor({
          uid: "qw",
          email: "drum8@moosbay.com",
          createdAt: fresh,
          emailVerified: true,
          posts: 0,
          karma: 0,
        }),
        now
      ),
      false
    );
    assert.equal(
      isTrustedReporter(
        actor({
          uid: "empty",
          posts: 0,
          karma: 500,
          createdAt: aged,
        }),
        now
      ),
      false
    );
    assert.equal(
      isTrustedReporter(
        actor({
          uid: "new",
          createdAt: fresh,
          posts: 40,
          karma: 200,
        }),
        now
      ),
      false
    );
    assert.equal(
      isTrustedReporter(
        actor({
          uid: "unverified",
          emailVerified: false,
          posts: 40,
        }),
        now
      ),
      false
    );
  });

  it("accepts an aged verified user with real activity", () => {
    assert.equal(isTrustedReporter(actor({ uid: "real" }), now), true);
  });

  it("does not treat farmed karma as trust by itself", () => {
    assert.equal(
      isTrustedReporter(
        actor({
          uid: "farmed",
          karma: 50000,
          posts: 0,
          createdAt: aged,
        }),
        now
      ),
      false
    );
  });
});

describe("ban decisions", () => {
  it("does not ban a victim reported only by sockpuppets", () => {
    const reporters = [
      actor({
        uid: "qw1",
        email: "drum4@moosbay.com",
        posts: 0,
        karma: 0,
      }),
      actor({
        uid: "qw2",
        email: "drum7@moosbay.com",
        posts: 0,
        karma: 0,
      }),
      actor({
        uid: "qw3",
        email: "drum8@moosbay.com",
        posts: 0,
        karma: 0,
      }),
    ];
    const count = independentTrustedReporterCount(reporters, new Map(), now);
    assert.equal(count, 0);
    assert.equal(shouldBanReportedUser(count, false), false);
  });

  it("does not ban when two high-karma empty accounts report someone", () => {
    const reporters = [
      actor({ uid: "a", karma: 60000, posts: 0 }),
      actor({ uid: "b", karma: 50000, posts: 1 }),
    ];
    const count = independentTrustedReporterCount(reporters, new Map(), now);
    assert.equal(count, 0);
    assert.equal(shouldBanReportedUser(count, false), false);
  });

  it("bans after three independent trusted reporters", () => {
    const reporters = [
      actor({ uid: "a", ip: "1.1.1.1" }),
      actor({ uid: "b", ip: "2.2.2.2" }),
      actor({ uid: "c", ip: "3.3.3.3" }),
    ];
    const count = independentTrustedReporterCount(reporters, new Map(), now);
    assert.equal(count, 3);
    assert.equal(shouldBanReportedUser(count, false), true);
  });

  it("collapses reporters on the same IP into one vote", () => {
    const reporters = [
      actor({ uid: "a", ip: "9.9.9.9" }),
      actor({ uid: "b", ip: "9.9.9.9" }),
      actor({ uid: "c", ip: "8.8.8.8" }),
    ];
    assert.equal(independentTrustedReporterCount(reporters, new Map(), now), 2);
    assert.equal(
      shouldBanReportedUser(
        independentTrustedReporterCount(reporters, new Map(), now),
        false
      ),
      false
    );
  });

  it("collapses a report ring that shares the same targets", () => {
    const reporters = [
      actor({ uid: "jasmine", email: "amandalarsson2023@gmail.com" }),
      actor({ uid: "c", email: "carolinecarlsson647@gmail.com" }),
      actor({ uid: "ilovetv", email: "sarahcarlsson0@gmail.com" }),
    ];
    const targets = new Map<string, Set<string>>([
      ["jasmine", new Set(["kara", "misty", "ace", "jelly"])],
      ["c", new Set(["kara", "misty", "ace"])],
      ["ilovetv", new Set(["kara", "misty", "ace", "skipper"])],
    ]);
    assert.equal(independentTrustedReporterCount(reporters, targets, now), 1);
  });

  it("still bans for abusive content even if the reporter is a troll", () => {
    assert.equal(shouldBanReportedUser(0, true), true);
  });
});

describe("reporter bans", () => {
  it("bans disposable mail, slur names, and empty report spam", () => {
    assert.equal(
      shouldBanReporter(
        actor({ uid: "milk", email: "goo11@milkgitter.com", posts: 1 })
      ),
      true
    );
    assert.equal(
      shouldBanReporter(actor({ uid: "hate", displayName: "RacistNigger" })),
      true
    );
    assert.equal(
      shouldBanReporter(
        actor({ uid: "spam", posts: 1, reportsFiled: 20, email: "spam@gmail.com" })
      ),
      false
    );
    assert.equal(
      shouldBanReporter(
        actor({ uid: "bomber", posts: 39, reportsFiled: 336, email: "bomber@gmail.com" })
      ),
      false
    );
    assert.equal(shouldBanReporter(actor({ uid: "real" })), false);
  });
});

describe("content classifier", () => {
  it("flags attacks and ignores support or self-harm vents", () => {
    assert.equal(hasAbusiveContent("You should kill yourself"), true);
    assert.equal(hasAbusiveContent("Kill yourself Kill yourself"), true);
    assert.equal(hasAbusiveContent("Faggot nb"), true);
    assert.equal(contentAbuseKind("Faggot nb"), "slur");
    assert.equal(contentAbuseKind("You should kill yourself"), "severe");
    assert.equal(
      hasAbusiveContent("Top 10 reasons why all rape victims deserved getting raped"),
      true
    );
    assert.equal(hasAbusiveContent("my snap is michael_felt"), false);
    assert.equal(hasAbusiveContent("Don't kill yourself"), false);
    assert.equal(hasAbusiveContent("please do not kys"), false);
    assert.equal(hasAbusiveContent("I want to kill myself"), false);
    assert.equal(hasAbusiveContent("I'm tired i swear I wish i could just snap."), false);
    assert.equal(
      hasAbusiveContent(
        "if you ever feel like you are going kill yourself soon, have a serious talk with someone"
      ),
      false
    );
    assert.equal(
      hasAbusiveContent(
        "read before u kys yall if you are seriously thinking ab committing. please please don't. call 988"
      ),
      false
    );
    assert.equal(
      hasAbusiveContent(
        'i used to say "go kill yourself" to some of the people i didn\'t like'
      ),
      false
    );
    assert.equal(hasAbusiveContent("instagram is fake, everything is sugarcoated"), false);
    assert.equal(hasAbusiveContent("my insta is aishakecce"), false);
    assert.equal(hasAbusiveContent("she also tells people to kys"), false);
    assert.equal(hasAbusiveContent("do no kill yourself. please stay"), false);
    assert.equal(hasAbusiveContent("fuck you kill yourself dude honestly i fucking hate this"), true);
    assert.equal(hasAbusiveContent("kys"), true);
    assert.equal(
      hasAbusiveContent("Yeah, maybe you should kill yourself you insufferable faggot."),
      true
    );
    assert.equal(hasAbusiveContent("don’t kill yourself, you might die"), false);
    assert.equal(
      hasAbusiveContent(
        "I see why people don’t like “go hang yourself” or “go kill yourself” as a joke."
      ),
      false
    );
    assert.equal(
      hasAbusiveContent(
        'they said "you should kill yourself now" on my vent'
      ),
      false
    );
    assert.equal(
      hasAbusiveContent('one time she said if ur a taurus u should kys'),
      false
    );
    assert.equal(contentAbuseKind("knew you was a bitch ass nigga"), "none");
    assert.equal(hasAbusiveName("ElectricNigga"), true);
    assert.equal(hasAbusiveName("EchoLikesRape"), true);
    assert.equal(hasAbusiveName("Misty_Mirrors"), false);
  });
});

describe("cleanup helpers", () => {
  it("detects disposable and farm emails without flagging ordinary gmail", () => {
    assert.equal(isDisposableEmail("goomy1@moosbay.com"), true);
    assert.equal(isDisposableEmail("peter@peteryng.com"), false);
    assert.equal(isFarmEmail("amandacarlsson2023@gmail.com"), true);
    assert.equal(isFarmEmail("ada@gmail.com"), false);
  });

  it("marks deleted empty reporters and farm reporters as trolls", () => {
    assert.equal(isTrollReporter(undefined, 0), true);
    assert.equal(isTrollReporter(undefined, 12), false);
    assert.equal(
      isTrollReporter(
        actor({
          uid: "jasmine",
          email: "amandalarsson2023@gmail.com",
          posts: 2,
          reportsFiled: 202,
        }),
        2
      ),
      true
    );
    assert.equal(isTrollReporter(actor({ uid: "real" }), 20), false);
  });

  it("restores 30 karma per troll report and skips banned troll targets", () => {
    const events = [
      { reporterUserID: "troll1", reportedUserID: "ihdk" },
      { reporterUserID: "troll2", reportedUserID: "ihdk" },
      { reporterUserID: "real", reportedUserID: "ihdk" },
      { reporterUserID: "troll1", reportedUserID: "sbm" },
    ];
    const trolls = new Set(["troll1", "troll2"]);
    assert.equal(karmaToRestore(events, "ihdk", trolls, false), 60);
    assert.equal(karmaToRestore(events, "sbm", trolls, true), 0);
  });

  it("bans spare farm accounts and reporting farm accounts", () => {
    assert.equal(
      shouldBanFarmAccount(
        actor({
          uid: "spare",
          email: "carlssonhanna718@gmail.com",
          posts: 0,
          reportsFiled: 0,
        })
      ),
      true
    );
    assert.equal(
      shouldBanFarmAccount(
        actor({
          uid: "hanna",
          email: "hannahjohansson@gmail.com",
          posts: 1,
          reportsFiled: 0,
        })
      ),
      false
    );
  });

  it("reads numeric and string karma", () => {
    assert.equal(readKarma(12), 12);
    assert.equal(readKarma("-200000"), -200000);
    assert.equal(readKarma(undefined), 0);
  });
});
