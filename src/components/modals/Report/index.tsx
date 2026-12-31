import React, { useState } from "react";
import { Button, Modal, Radio } from "antd";

const reportReasons = [
  { option: 1, label: "Threatening or explicit violence" },
  { option: 2, label: "Commits abuse or is harmful" },
  { option: 3, label: "Private and personal information" },
  { option: 4, label: "Illegal activities" },
  { option: 5, label: "Malicious (Phishing, Scam, Spam)" },
];

function ReportModal({
  close,
  submit,
}: {
  close: () => void;
  submit: (option?: number) => void;
}) {
  const [option, setOption] = useState<number>();

  return (
    <Modal
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            disabled={option === undefined}
            onClick={() => {
              submit(option);
              close();
            }}
            type="primary"
          >
            Submit
          </Button>
        </>
      }
      onCancel={close}
      open
      title="Report"
    >
      <p className="mb-4">Reasons for the report</p>
      <Radio.Group
        className="flex flex-col gap-2"
        onChange={(event) => setOption(event.target.value)}
        value={option}
      >
        {reportReasons.map((reason) => (
          <Radio key={reason.option} value={reason.option}>
            {reason.label}
          </Radio>
        ))}
      </Radio.Group>
    </Modal>
  );
}

export default ReportModal;
