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
      <Container className="modal-container full-center" style={{ zIndex: 10 }}>
        <Container className="modal container medium column ov-auto bg-surface br4">
          <Container className="x-fill justify-center bg-surface-muted py16">
            <h4 className="grey-11 tac">Report</h4>
          </Container>
          <Container className="column x-fill pa16">
            <h6 className="blue bold mb16">Reasons for the report</h6>
            <Container
              className="clickable align-center mb16"
              onClick={() =>
                this.handleChange({
                  option: 1,
                  violence: !violence,
                })
              }
            >
              <input
                className="mr8"
                checked={violence}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Threatening or explicit violence</p>
            </Container>
            <Container
              className="clickable align-center mb16"
              onClick={() =>
                this.handleChange({
                  abuse: !abuse,
                  option: 2,
                })
              }
            >
              <input
                className="mr8"
                checked={abuse}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Commits abuse or is harmful</p>
            </Container>
            <Container
              className="clickable align-center mb16"
              onClick={() =>
                this.handleChange({
                  option: 3,
                  privateInformation: !privateInformation,
                })
              }
            >
              <input
                className="mr8"
                checked={privateInformation}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Private and personal information</p>
            </Container>
            <Container
              className="clickable align-center mb16"
              onClick={() =>
                this.handleChange({
                  illegal: !illegal,
                  option: 4,
                })
              }
            >
              <input
                className="mr8"
                checked={illegal}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Illegal activities</p>
            </Container>
            <Container
              className="clickable align-center mb16"
              onClick={() =>
                this.handleChange({
                  malicious: !malicious,
                  option: 5,
                })
              }
            >
              <input
                className="mr8"
                checked={malicious}
                style={{ minWidth: "13px" }}
                type="checkbox"
              />
              <p>Malicious (Phishing, Scam, Spam)</p>
            </Container>
          </Container>
          {somethingChanged && (
            <Container className="full-center border-top pa16">
              <button
                className="button-2 py8 px32 mx4 br4"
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
        <Container className="modal-background" onClick={close} />
      </Container>
    );
  }
}

export default ReportModal;
