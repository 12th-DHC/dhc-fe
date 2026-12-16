import styled from "@emotion/styled";

import { InnerBox } from "../styles/Box.style";
import { SmallTitleText } from "../styles/Text.style";
import CheckBox from "./CheckBox";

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

function StudentCheckBox({ title, name, items }: StudentCheckBoxProps) {
  return (
    <InnerBox style={InnerBoxStyle}>
      <SmallTitleText>
        {title} · {name || <EmptyName>이름 미등록</EmptyName>}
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

const ReasonText = styled.p`
  margin: -1% 0 3% 0;
  font-size: 12px;
  color: #9a9a9a;
`;

const EmptyName = styled.span`
  color: #9a9a9a;
  font-weight: 500;
`;

export default StudentCheckBox;
