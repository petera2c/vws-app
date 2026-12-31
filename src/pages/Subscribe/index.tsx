import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";

import { loadStripe } from "@stripe/stripe-js";
import {
  CardElement,
  Elements,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "antd";
import { message } from "../../antdMessage";
import axios from "axios";

import { ThemeContext, UserContext } from "../../context";
import { apiBase } from "../../config/apiBase";
import { trackEvent } from "../../analytics";
import { readThemeToken } from "../../theme";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";

const CheckoutForm = () => {
  const { user } = useContext(UserContext);
  const { resolvedTheme } = useContext(ThemeContext);

  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLElement>
  ) => {
    event.preventDefault();

    if (elements == null) {
      return;
    }

    if (!stripe || !user?.email) {
      message.error("Please log in to subscribe.");
      return;
    }

    const { paymentMethod, error } = await stripe.createPaymentMethod({
      type: "card",
      card: elements.getElement(CardElement),
    });

    if (error || !paymentMethod) {
      message.error(error?.message || "Could not read the card.");
      return;
    }

    axios
      .post(`${apiBase}/subscribe`, {
        payment_method: paymentMethod.id,
        email: user.email,
      })
      .then((res) => {
        const { success } = res.data;
        if (success) {
          trackEvent("subscribe");
          navigate("/subscription-successful");
        }
        else message.error(res.data.message);
      })
      .catch(() => {
        message.error("Subscriptions are unavailable right now.");
      });
  };

  return (
    <form className="w-full bg-page p-4 rounded-lg" onSubmit={handleSubmit}>
      <CardElement
        key={resolvedTheme}
        options={{
          style: {
            base: {
              color: readThemeToken("--text-primary"),
              fontFamily: readThemeToken("--font-theme") || '"Nunito Sans", sans-serif',
              "::placeholder": {
                color: readThemeToken("--text-muted"),
              },
            },
          },
        }}
      />
      <Container className="w-full justify-end">
        <Button
          className="mt-4"
          disabled={!stripe || !elements}
          onClick={handleSubmit}
          type="primary"
        >
          Pay
        </Button>
      </Container>
    </form>
  );
};

const stripePromise = loadStripe(
  window.location.hostname === "localhost"
    ? "pk_test_C6VKqentibktzCQjTRZ9vOuY"
    : "pk_live_fbteh655nQqpE4WEFr6fs5Pm"
);

const App = () => (
  <Page
    className="items-center bg-page p-4"
    description="Help Support Vent With Strangers"
    title="Subscribe"
  >
    <Container className="flex-col relative w-full min-w-0 max-w-[1000px] items-center bg-surface p-4 min-[940px]:p-8 min-[940px]:min-w-[280px] rounded-lg">
      <h1 className="text-secondary fill-secondary text-center mb-4">Subscribing will...</h1>
      <ul className="text-lg !text-primary mb-4">
        <li>All 'pay to use' future features</li>
      </ul>
      <Container className="items-center justify-center mb-4">
        <p className="text-2xl">$1</p>
        <p className="text-2xl">/Month</p>
      </Container>

      <Elements stripe={stripePromise}>
        <CheckoutForm />
      </Elements>
    </Container>
  </Page>
);

export default App;
