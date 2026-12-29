import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from "@fortawesome/free-solid-svg-icons";

import Container from "../../containers/Container";

import { UserContext } from "../../../context";
import { getIsMobileOrTablet } from "../../../util";
import { signUp } from "./util";

type SignUpModalProps = {
  setActiveModal: (value?: string) => void;
};

function SignUpModal({ setActiveModal }: SignUpModalProps) {
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm<{
    displayName: string;
    email: string;
    password: string;
    passwordConfirm: string;
  }>();

  const { setUserBasicInfo } = useContext(UserContext);

  const [canSeePassword, setCanSeePassword] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>();

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());
  }, [setIsMobileOrTablet]);

  return (
    <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s]">
      <Container
        className={
          "fixed z-[1] max-h-[80vh] overflow-hidden flex-col items-center overflow-auto bg-surface rounded " +
          (isMobileOrTablet ? "mx-2" : "relative min-w-[280px] w-[35vw] basis-auto")
        }
      >
        <Container className="w-full justify-center bg-accent py-4">
          <h4 className="text-center text-on-accent fill-on-accent">Create an Account</h4>
        </Container>

        <Container className="w-full flex-col">
          <form
            className="w-full flex-col"
            onSubmit={handleSubmit((data) => {
              signUp(data, navigate, setActiveModal, setUserBasicInfo);
            })}
          >
            <Container className="w-full flex-col px-8 py-4">
              <input
                className="py-2 px-4 mb-2 rounded"
                type="text"
                name="displayName"
                placeholder="Display Name"
                {...register("displayName", {
                  required: "Required",
                })}
              />
              <input
                className="py-2 px-4 rounded"
                name="email"
                type="text"
                placeholder="Email Address"
                {...register("email", {
                  required: "Required",
                })}
              />
              <p className="font-normal mb-2">
                (Your email address will never be shown to anyone.)
              </p>
              <Container className="w-full flex shrink-0 flex-wrap">
                <Container
                  className={
                    "flex-col " + (isMobileOrTablet ? "w-full" : "w-1/2 pr-2")
                  }
                >
                  <input
                    className="py-2 px-4 mb-2 rounded"
                    name="password"
                    type={canSeePassword ? "" : "password"}
                    placeholder="Password"
                    {...register("password", {
                      required: "Required",
                    })}
                  />
                </Container>
                <Container
                  className={
                    "flex-col " + (isMobileOrTablet ? "w-full" : "w-1/2 pl-2")
                  }
                >
                  <Container className="w-full items-center justify-center">
                    <input
                      className="py-2 px-4 mb-2 rounded"
                      name="passwordConfirm"
                      type={canSeePassword ? "" : "password"}
                      placeholder="Confirm Password"
                      {...register("passwordConfirm", {
                        required: "Required",
                      })}
                    />
                    <FontAwesomeIcon
                      className={
                        "cursor-pointer ml-2 " + (canSeePassword ? "!text-accent !fill-accent" : "")
                      }
                      icon={faEye}
                      onClick={() => setCanSeePassword(!canSeePassword)}
                    />
                  </Container>
                </Container>
              </Container>
            </Container>
            <Container className="flex-col w-full items-center justify-center border-t border-line [&.active]:border-accent px-8 py-4">
              <button className="w-full bg-accent text-on-accent fill-on-accent py-2 rounded" type="submit">
                Create Account
              </button>

              <p className="w-full text-center mt-2">
                Already have an account?&nbsp;
                <span
                  className="cursor-pointer !text-accent !fill-accent"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveModal("login");
                  }}
                >
                  Login
                </span>
              </p>
            </Container>
          </form>
        </Container>
      </Container>
      <Container
        className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed"
        onClick={(e) => {
          e.preventDefault();
          setActiveModal("");
        }}
      />
    </Container>
  );
}

export default SignUpModal;
