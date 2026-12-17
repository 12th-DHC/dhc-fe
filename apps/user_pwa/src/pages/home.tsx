import { useQuery } from "@tanstack/react-query";
import styled from "@emotion/styled";

import { getCleaningSearch, getUserInfo } from "../apis/user";

import Navbar from "../components/Navbar";
import { Skeleton } from "@repo/ui";
import StudentCheckBox from "../components/StudentCheckBox";
import TitleBar from "../components/TitleBar";

import { PageBox, ScrollBox } from "../styles/Box.style";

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

const IND_ONLY_REASON = "개인구역 청소";

const parseNotPassedItems = (reason?: string | null) => {
  if (!reason) return null;
  const nums = reason
    .split(/[^0-9]+/)
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value >= 1 && value <= CLEANING_ITEMS.length);
  if (nums.length === 0) return null;
  return new Set(nums);
};

const toItems = (reason?: string | null, passed?: boolean, indPassed?: boolean) => {
  const notPassed = parseNotPassedItems(reason);
  const isUnknownFail = passed === false && reason !== IND_ONLY_REASON;

  return [
    ...CLEANING_ITEMS.map((label, index) => ({
      label,
      passed: notPassed ? notPassed.has(index + 1) : isUnknownFail,
    })),
    { label: IND_ONLY_REASON, passed: indPassed === false },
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

  const aItems = toItems(cleaning?.anotpassReason, cleaning?.apassed, cleaning?.aindPassed);
  const bItems = toItems(cleaning?.bnotpassReason, cleaning?.bpassed, cleaning?.bindPassed);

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
        {isLoading && (
          <>
            <StudentCheckBox title="A 학생" name="" items={aItems} isLoading />
            <StudentCheckBox title="B 학생" name="" items={bItems} isLoading />
          </>
        )}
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
