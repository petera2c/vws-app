import React, { useState } from "react";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";

function SignUpPage() {
  const [starterModal, setStarterModal] = useState(true);

  return (
    <Page className="p-4" title="Sign Up">
      <Container>
        <Container className="flex-1 items-center justify-center bg-surface p-4 rounded-lg">
          <h1
            className="text-secondary fill-secondary cursor-pointer text-center"
            onClick={() => setStarterModal(true)}
          >
            Please <span className="!text-accent !fill-accent">sign in</span> to view your profile :)
          </h1>
        </Container>
        <SubscribeColumn slot="2023362297" />
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
  );
}

export default SignUpPage;
