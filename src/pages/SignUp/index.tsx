import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import PageWithSidebar from "../../components/containers/PageWithSidebar";

function SignUpPage() {
  return (
    <PageWithSidebar containerClassName="" title="Sign Up">
        <Container className="flex-1 flex-col items-center justify-center bg-surface p-4 rounded-lg gap-4">
          <h1 className="text-center">Please sign in to view your profile</h1>
          <Container className="gap-2">
            <Link to="/login">
              <Button>Login</Button>
            </Link>
            <Link to="/signup">
              <Button type="primary">Sign Up</Button>
            </Link>
          </Container>
        </Container>
    </PageWithSidebar>
  );
}

export default SignUpPage;
