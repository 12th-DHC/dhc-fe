import { Skeleton } from "@repo/ui";

import {
  CardWrapper,
  RoomHeader,
  StudentRow,
} from "../styles/RoomEmailCard.style";

function RoomEmailSkeleton() {
  return (
    <CardWrapper aria-hidden>
      <RoomHeader>
        <Skeleton $width="56px" $height="18px" />
        <Skeleton $width="64px" $height="20px" $radius="10px" />
      </RoomHeader>

      {["A", "B"].map((student) => (
        <StudentRow key={student}>
          <Skeleton $width="40px" />
          <Skeleton $width="56px" />
          <Skeleton $width="180px" />
        </StudentRow>
      ))}
    </CardWrapper>
  );
}

export default RoomEmailSkeleton;
