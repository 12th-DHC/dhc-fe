import styled from "@emotion/styled";

import { useIncompleteRooms } from "../queries/useIncompleteRooms";
import { useTodayStatistics } from "../queries/useTodayStatistics";

import { Skeleton } from "@repo/ui";
import StatCard from "../components/StatCard";
import SkeletonRows from "../components/SkeletonRows";

import { getErrorMessage } from "../utils/error";
import { Title, Desc } from "../styles/PageHeader.style";
import {
  RoomSection,
  TableWrapper,
  SectionTitle,
  Table,
  Th,
  Tr,
  Td,
} from "../styles/SectionTable.style";

function DashBoard() {
  const { data, error, isLoading } = useTodayStatistics();
  const errorMessage = getErrorMessage(error);
  const {
    data: incompleteRooms = [],
    error: roomsError,
    isLoading: isLoadingRooms,
  } = useIncompleteRooms();
  const roomsErrorMessage = getErrorMessage(roomsError);

  return (
    <>
      <Title>어드민 대시보드</Title>
      <Desc>기숙사 전체 청소 현황 요약</Desc>

      <Grid>
        <StatCard label="전체 인원" value={isLoading ? <Skeleton $width="72px" $height="28px" /> : (data?.userCount ?? "-")} />
        <StatCard label="점검 완료" value={isLoading ? <Skeleton $width="72px" $height="28px" /> : (data?.checkedCount ?? "-")} />
        <StatCard label="공통 통과" value={isLoading ? <Skeleton $width="72px" $height="28px" /> : (data?.passedCount ?? "-")} />
        <StatCard label="개인 통과" value={isLoading ? <Skeleton $width="72px" $height="28px" /> : (data?.indPassedCount ?? "-")} />
      </Grid>
      {errorMessage && <ErrorText>{errorMessage}</ErrorText>}

      <RoomSection>
        <SectionTitle>미완료 호실</SectionTitle>
        {roomsErrorMessage && <ErrorText>{roomsErrorMessage}</ErrorText>}
        <TableWrapper>
          <Table>
            <thead>
              <tr>
                <Th>호실</Th>
                <Th>담당 학생 (A·B)</Th>
                <Th>미완료 개수</Th>
              </tr>
            </thead>
            <tbody>
              {isLoadingRooms && <SkeletonRows columns={3} />}
              {!isLoadingRooms && incompleteRooms.length === 0 && (
                <Tr>
                  <Td colSpan={3}>표시할 데이터가 없습니다.</Td>
                </Tr>
              )}
              {incompleteRooms.map((r) => (
                <Tr key={r.roomNumber}>
                  <Td $bold>{r.roomNumber}호</Td>
                  <Td>{r.students.join(" · ") || "-"}</Td>
                  <Td $danger={r.incompleteCount > 0}>
                    {r.incompleteCount}개
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrapper>
      </RoomSection>
    </>
  );
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
`;

const ErrorText = styled.p`
  margin: 8px 0 0;
  font-size: 13px;
  color: #f84f4f;
`;

export default DashBoard;
