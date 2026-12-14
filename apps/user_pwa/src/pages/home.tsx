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

  const aItems = [
    {
      label: "공동 구역 통과",
      passed: cleaning?.apassed ?? false,
      reason: cleaning?.anotpassReason,
    },
    {
      label: "개인 구역 통과",
      passed: cleaning?.aindPassed ?? false,
      reason: cleaning?.aindNotpassReason,
    },
  ];

  const bItems = [
    {
      label: "공동 구역 통과",
      passed: cleaning?.bpassed ?? false,
      reason: cleaning?.bnotpassReason,
    },
    {
      label: "개인 구역 통과",
      passed: cleaning?.bindPassed ?? false,
      reason: cleaning?.bindNotpassReason,
    },
  ];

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
          <StudentCheckBox title="A 학생 담당" name={userInfo?.aname ?? ""} items={aItems} />
        )}
        {!isLoading && !infoError && (
          <StudentCheckBox title="B 학생 담당" name={userInfo?.bname ?? ""} items={bItems} />
        )}
      </ScrollBox>
      <Navbar selected={"home"} />
    </PageBox>
  );
}

export default HomePage;
