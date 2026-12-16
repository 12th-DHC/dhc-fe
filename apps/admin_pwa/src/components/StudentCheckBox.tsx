import { Skeleton, SkeletonItem } from "@repo/ui";

import { InnerBox } from "../styles/Box.style";
import { SmallTitleText } from "../styles/Text.style";
import CheckBox from "./CheckBox";
import { COMMON_ITEMS, IND_ITEMS } from "../constants/cleaning";

interface StudentCheckBoxProps {
  status: boolean[];
  room: number;
  alpha: string;
  changeCheck: (room: number, idx: number, alpha: string, status: boolean) => void;
  name: string;
  isLoading: boolean;
  showZoneCheck: boolean;
}

const InnerBoxStyle = {
    marginBottom: "6%",
}

function StudentCheckBox({
  status,
  room,
  alpha,
  changeCheck,
  name,
  isLoading,
  showZoneCheck
}: StudentCheckBoxProps) {
  return (
    <InnerBox style={InnerBoxStyle}>
        <SmallTitleText>{alpha} 학생 담당 ·{" "}
          {isLoading ? <Skeleton $width="56px" /> : name || "이름 미등록"}</SmallTitleText>
      {isLoading &&
        (showZoneCheck ? [...COMMON_ITEMS, ...IND_ITEMS] : COMMON_ITEMS).map((text) => (
          <SkeletonItem key={text} />
        ))}
      {!isLoading &&
        COMMON_ITEMS.map((text, index) => (
          <CheckBox
            key={text}
            status={status[index]}
            text={text}
            idx={index}
            room={room}
            alpha={alpha}
            changeCheck={changeCheck}
          />
        ))}
      {!isLoading &&
        showZoneCheck &&
        IND_ITEMS.map((text, index) => (
          <CheckBox
            key={text}
            status={status[COMMON_ITEMS.length + index]}
            text={text}
            idx={COMMON_ITEMS.length + index}
            room={room}
            alpha={alpha}
            changeCheck={changeCheck}
            iconRight
          />
        ))}
    </InnerBox>
  );
}

export default StudentCheckBox;
