import React, { Component } from "react";

import Container from "../../containers/Container";

type ReportModalProps = {
  close: () => void;
  submit: (option?: number) => void;
};

type ReportModalState = {
  abuse: boolean;
  illegal: boolean;
  malicious: boolean;
  option?: number;
  privateInformation: boolean;
  violence: boolean;
  somethingChanged: boolean;
};

class ReportModal extends Component<ReportModalProps, ReportModalState> {
  _ismounted = false;
  state: ReportModalState = {
    abuse: false,
    illegal: false,
    malicious: false,
    option: undefined,
    privateInformation: false,
    violence: false,
    somethingChanged: false,
  };
  componentDidMount() {
    this._ismounted = true;
  }
  componentWillUnmount() {
    this._ismounted = false;
  }
  handleChange = (stateObj: Partial<ReportModalState>) => {
    const stateObj2: ReportModalState = {
      abuse: false,
      illegal: false,
      malicious: false,
      privateInformation: false,
      somethingChanged: true,
      violence: false,
    };
    this.setState({ ...stateObj2, ...stateObj });
  };
  render() {
    const { close, submit } = this.props; // Functions
    const {
      abuse,
      illegal,
      malicious,
      option,
      privateInformation,
      violence,
      somethingChanged,
    } = this.state;

    return (
      <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s]" style={{ zIndex: 10 }}>
        <Container className="fixed z-[1] max-h-[80vh] overflow-hidden relative min-w-[280px] w-[35vw] basis-auto flex-col overflow-auto bg-surface rounded">
          <Container className="w-full justify-center bg-surface-muted py-4">
            <h4 className="text-secondary text-center">Report</h4>
          </Container>
          <Container className="flex-col w-full p-4">
            <h6 className="!text-accent !fill-accent font-bold mb-4">Reasons for the report</h6>
            <Container
              className="cursor-pointer items-center mb-4"
              onClick={() =>
                this.handleChange({
                  option: 1,
                  violence: !violence,
                })
              }
            >
              <input
                className="mr-2"
                checked={violence}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Threatening or explicit violence</p>
            </Container>
            <Container
              className="cursor-pointer items-center mb-4"
              onClick={() =>
                this.handleChange({
                  abuse: !abuse,
                  option: 2,
                })
              }
            >
              <input
                className="mr-2"
                checked={abuse}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Commits abuse or is harmful</p>
            </Container>
            <Container
              className="cursor-pointer items-center mb-4"
              onClick={() =>
                this.handleChange({
                  option: 3,
                  privateInformation: !privateInformation,
                })
              }
            >
              <input
                className="mr-2"
                checked={privateInformation}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Private and personal information</p>
            </Container>
            <Container
              className="cursor-pointer items-center mb-4"
              onClick={() =>
                this.handleChange({
                  illegal: !illegal,
                  option: 4,
                })
              }
            >
              <input
                className="mr-2"
                checked={illegal}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Illegal activities</p>
            </Container>
            <Container
              className="cursor-pointer items-center mb-4"
              onClick={() =>
                this.handleChange({
                  malicious: !malicious,
                  option: 5,
                })
              }
            >
              <input
                className="mr-2"
                checked={malicious}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Malicious (Phishing, Scam, Spam)</p>
            </Container>
          </Container>
          {somethingChanged && (
            <Container className="items-center justify-center border-t border-line [&.active]:border-accent p-4">
              <button
                className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent py-2 px-8 mx-1 rounded"
                onClick={() => {
                  submit(option);
                  close();
                }}
              >
                Submit
              </button>
            </Container>
          )}
        </Container>
        <Container className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed" onClick={close} />
      </Container>
    );
  }
}

export default ReportModal;
