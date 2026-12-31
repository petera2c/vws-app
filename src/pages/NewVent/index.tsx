import React, { useContext } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import NewVentComponent from "../../components/NewVent";
import PageWithSidebar from "../../components/containers/PageWithSidebar";
import SeoFaq from "../../components/SeoFaq";

import { UserContext } from "../../context";
import { postVentFaqs } from "../../seo/landings";
import { readSearchParam } from "../../util";

function NewVentPage() {
  const location = useLocation();
  const { id } = useParams();

  const { user } = useContext(UserContext);

  const { search } = location;
  const ventID = id || readSearchParam(search, "id") || null;

  return (
    <PageWithSidebar containerClassName="">
        <Container className="flex-1 flex-col gap-4">
          {!user && (
            <Container className="items-center justify-center bg-surface p-4 rounded-lg gap-2">
              <p>Sign in to post a vent.</p>
              <Link to="/login">
                <Button>Login</Button>
              </Link>
              <Link to="/signup">
                <Button type="primary">Sign Up</Button>
              </Link>
            </Container>
          )}
          <NewVentComponent ventID={ventID} />
          {!ventID && (
            <Container className="flex-col bg-surface rounded-lg gap-3 p-4">
              <SeoFaq faqs={postVentFaqs} />
            </Container>
          )}
        </Container>
    </PageWithSidebar>
  );
}

export default NewVentPage;
