import { useQuery } from "@tanstack/react-query";
import styled from "@emotion/styled";

import { getCleaningSearch, getUserInfo } from "../apis/user";

import Navbar from "../components/Navbar";
import { Skeleton, SkeletonItem } from "@repo/ui";
import StudentCheckBox from "../components/StudentCheckBox";
import TitleBar from "../components/TitleBar";

import { InnerBox, PageBox, ScrollBox } from "../styles/Box.style";
import { SmallTitleText } from "../styles/Text.style";

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const CLEANING_ITEMS = [
  "침구정리",
  "개인물품 및 의복정리",
  "호실 내 소등하기",
  "전기콘센트 뽑기",
  "바닥정리 및 신발정리",
];

const toItems = (reason?: string | null, indPassed?: boolean | null) => {
  const failedCodes = reason?.split("/") ?? [];
  const isChecked = reason !== undefined;

  return [
    ...CLEANING_ITEMS.map((label, index) => ({
      label,
      passed: isChecked && !failedCodes.includes(String(index + 1)),
    })),
    { label: "개인구역 청소", passed: indPassed === true },
  ];
};

function HomePage() {
  const today = formatDate(new Date());

  const userInfoQuery = useQuery({
    queryKey: ["userInfo"],
    queryFn: getUserInfo,
  });

  const cleaningQuery = useQuery({
    queryKey: ["cleaningSearch", today],
    queryFn: () => getCleaningSearch(today),
    refetchInterval: 10_000,
  });

  const userInfo = userInfoQuery.data;
  const cleaning = cleaningQuery.data;
  const isLoading = userInfoQuery.isLoading || cleaningQuery.isLoading;
  const infoError = userInfoQuery.error;

  const aItems = toItems(cleaning?.anotpassReason, cleaning?.aindPassed);
  const bItems = toItems(cleaning?.bnotpassReason, cleaning?.bindPassed);

  return (
    <PageBox>
      <ScrollBox>
        <TitleBar
          title={
            userInfoQuery.isLoading ? (
              <Skeleton $width="90px" $height="28px" />
            ) : userInfo ? (
              `${userInfo.roomNumber}호`
            ) : (
              "내 호실"
            )
          }
          description={"오늘의 청소 점검 현황을 확인하세요."}
        />
        {isLoading &&
          ["A", "B"].map((student) => (
            <InnerBox key={student} style={{ marginBottom: "6%" }}>
              <SmallTitleText>
                {student} 학생 · <Skeleton $width="56px" />
              </SmallTitleText>
              {[...CLEANING_ITEMS, "개인구역 청소"].map((label) => (
                <SkeletonItem key={label} />
              ))}
            </InnerBox>
          ))}
        {infoError && <MessageText>사용자 정보를 불러오지 못했습니다.</MessageText>}
        {!isLoading && !infoError && cleaningQuery.isError && !cleaning && (
          <MessageText>점검 결과를 불러오지 못했습니다.</MessageText>
        )}
        {!isLoading && !infoError && cleaning === null && (
          <MessageText>아직 오늘 점검 전이에요.</MessageText>
        )}
        {!isLoading && !infoError && cleaning && (
          <StudentCheckBox title="A 학생" name={userInfo?.aname ?? ""} items={aItems} />
        )}
        {!isLoading && !infoError && cleaning && (
          <StudentCheckBox title="B 학생" name={userInfo?.bname ?? ""} items={bItems} />
        )}
      </ScrollBox>
      <Navbar selected={"home"} />
    </PageBox>
  );
}

const MessageText = styled.p`
  width: 80%;
  font-size: 14px;
  color: #7a7a7a;
  margin: 10px 0;
`;

export default HomePage;
