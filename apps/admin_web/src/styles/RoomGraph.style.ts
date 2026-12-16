import { mainColor } from "@repo/ui";
import styled from "@emotion/styled";

export const Head = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
`;

export const Text = styled.div``;

export const HeadActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const PeriodTrigger = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  color: #111827;
  font-size: 15px;
  font-weight: 600;
  padding: 0 14px;
  cursor: pointer;

  span {
    color: ${mainColor};
    font-size: 10px;
  }

  &:hover {
    border-color: ${mainColor};
  }
`;

export const ExportButton = styled.button`
  background: #fff;
  border: 1.5px solid ${mainColor};
  color: ${mainColor};
  font-size: 15px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 10px;
  cursor: pointer;

  &:hover {
    background: #f3e8ff;
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

const badgeColors = {
  완료: { background: "#dcfce7", color: "#16a34a" },
  미완료: { background: "#fef3c7", color: "#d97706" },
  "기록 없음": { background: "#f3f4f6", color: "#6b7280" },
};

export const Badge = styled.span<{ $status: keyof typeof badgeColors }>`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 25%;
  font-size: 12px;
  font-weight: 600;
  background: ${({ $status }) => badgeColors[$status].background};
  color: ${({ $status }) => badgeColors[$status].color};
`;

export const ExportFeedback = styled.p<{ $success?: boolean }>`
  margin: 6px 0 0;
  font-size: 13px;
  color: ${({ $success }) => ($success ? "#16a34a" : "#f84f4f")};
`;

export const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;
