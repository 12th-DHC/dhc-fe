import { InnerBox } from "../styles/Box.style";
import { SmallTitleText } from "../styles/Text.style";
import CheckBox from "./CheckBox";
import styled from "@emotion/styled";

type StatusItem = {
  label: string;
  passed: boolean;
  reason?: string;
};

interface StudentCheckBoxProps {
  title: string;
  name: string;
  items: StatusItem[];
}

const InnerBoxStyle = {
  marginBottom: "6%",
};

const ReasonText = styled.p`
  margin: -1% 0 3% 0;
  font-size: 12px;
  color: #9a9a9a;
`;

function StudentCheckBox({ title, name, items }: StudentCheckBoxProps) {
  return (
    <InnerBox style={InnerBoxStyle}>
      <SmallTitleText>
        {title} · {name || "이름 미등록"}
      </SmallTitleText>
      {items.map((item) => (
        <div key={item.label}>
          <CheckBox status={item.passed} text={item.label} />
          {!item.passed && item.reason && <ReasonText>사유: {item.reason}</ReasonText>}
        </div>
      ))}
    </InnerBox>
  );
}

export default StudentCheckBox;
