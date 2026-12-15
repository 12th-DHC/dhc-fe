import Navbar from "../components/Navbar";
import StudentCheckBox from "../components/StudentCheckBox";
import TitleBar from "../components/TitleBar";
import { PageBox, ScrollBox } from "../styles/Box.style";
import { useQuery } from "@tanstack/react-query";
import { getCleaningSearch, getUserInfo } from "../apis/user";
import styled from "@emotion/styled";

const MessageText = styled.p`
  width: 80%;
  font-size: 14px;
  color: #7a7a7a;
  margin: 10px 0;
`;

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

const parseNotPassedItems = (reason?: string | null) => {
  if (!reason) return new Set<number>();
  return new Set(
    reason
      .split("/")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isInteger(value) && value >= 1 && value <= CLEANING_ITEMS.length)
  );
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
  });

  const userInfo = userInfoQuery.data;
  const cleaning = cleaningQuery.data;
  const isLoading = userInfoQuery.isLoading || cleaningQuery.isLoading;
  const infoError = userInfoQuery.error;

  const aNotPassed = parseNotPassedItems(cleaning?.aindNotpassReason);
  const bNotPassed = parseNotPassedItems(cleaning?.bindNotpassReason);

  const aItems = CLEANING_ITEMS.map((label, index) => {
    const itemNumber = index + 1;
    const passed = cleaning ? !aNotPassed.has(itemNumber) : false;
    return { label, passed };
  });

  const bItems = CLEANING_ITEMS.map((label, index) => {
    const itemNumber = index + 1;
    const passed = cleaning ? !bNotPassed.has(itemNumber) : false;
    return { label, passed };
  });

  return (
    <PageBox>
      <ScrollBox>
        <TitleBar
          title={userInfo ? `${userInfo.roomNumber}호` : "내 호실"}
          description={"오늘의 청소 점검 현황을 확인하세요."}
        />
        {isLoading && <MessageText>불러오는 중...</MessageText>}
        {infoError && <MessageText>사용자 정보를 불러오지 못했습니다.</MessageText>}
        {!isLoading && !infoError && (
          <StudentCheckBox title="A 학생" name={userInfo?.aname ?? ""} items={aItems} />
        )}
        {!isLoading && !infoError && (
          <StudentCheckBox title="B 학생" name={userInfo?.bname ?? ""} items={bItems} />
        )}
      </ScrollBox>
      <Navbar selected={"home"} />
    </PageBox>
  );
}

export default HomePage;
