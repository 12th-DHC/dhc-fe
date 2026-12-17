import { useQuery } from "@tanstack/react-query";
import styled from "@emotion/styled";

import { getWeeklyStatistics } from "../apis/user";

import Navbar from "../components/Navbar";
import CheckBar, { CheckBarSkeleton } from "../components/CheckBar";
import TitleBar from "../components/TitleBar";

import { AutoCenterdBox, PageBox, ScrollBox } from "../styles/Box.style";

const CheckBoxesBoxStyle = {
  gap: "12px",
  flex: 1,
  justifyContent: "flex-start",
};

const getWeekOfMonth = (date: Date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  return Math.ceil((date.getDate() + firstDay) / 7);
};

function StatisticsPage() {
  const now = new Date();
  const request = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    week: getWeekOfMonth(now),
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["weeklyStatistics", request.year, request.month, request.week],
    queryFn: () => getWeeklyStatistics(request),
  });

  return (
    <PageBox>
      <ScrollBox>
        <TitleBar title={"주차별 통계"} description={"주차별 미완료 개수를 확인하세요."} />
        <AutoCenterdBox style={CheckBoxesBoxStyle}>
          {isLoading &&
            Array.from({ length: 5 }, (_, i) => (
              <CheckBarSkeleton key={i} width="80%" title={`${i + 1}주차`} />
            ))}
          {error && <MessageText>통계를 불러오지 못했습니다.</MessageText>}
          {!isLoading && !error && (data?.length ?? 0) === 0 && (
            <MessageText>이번 달 통계가 없습니다.</MessageText>
          )}
          {data?.map((item) => (
            <CheckBar
              key={item.week}
              width="80%"
              title={`${item.week}주차`}
              value={item.incompleteCount}
            />
          ))}
        </AutoCenterdBox>
      </ScrollBox>
      <Navbar selected={"statistics"} />
    </PageBox>
  );
}

const MessageText = styled.p`
  width: 80%;
  font-size: 14px;
  color: #7a7a7a;
  margin: 10px 0;
`;

export default StatisticsPage;
